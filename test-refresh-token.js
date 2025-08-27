const http = require('http');

// Exemple d'utilisation du système de refresh token

async function testRefreshToken() {
  console.log('=== Test du système de refresh token ===\n');

  // 1. Login pour obtenir les tokens initiaux
  console.log('1. Login pour obtenir access_token et refresh_token...');
  const loginData = JSON.stringify({
    email: 'admin@gaya.local',
    password: 'admin123'
  });

  const loginResponse = await makeRequest('POST', '/auth/login', loginData);
  console.log('Login response:', JSON.stringify(loginResponse, null, 2));
  
  if (!loginResponse.access_token || !loginResponse.refresh_token) {
    console.error('❌ Login failed - no tokens received');
    return;
  }

  const { access_token, refresh_token } = loginResponse;
  console.log('✅ Login successful\n');

  // 2. Test de l'utilisation du refresh token
  console.log('2. Test du refresh token...');
  const refreshData = JSON.stringify({
    refresh_token: refresh_token
  });

  const refreshResponse = await makeRequest('POST', '/auth/refresh', refreshData);
  console.log('Refresh response:', JSON.stringify(refreshResponse, null, 2));

  if (!refreshResponse.access_token || !refreshResponse.refresh_token) {
    console.error('❌ Refresh token failed');
    return;
  }

  console.log('✅ Refresh token successful\n');

  // 3. Test de la liste des tokens actifs
  console.log('3. Récupération des tokens actifs...');
  const tokensResponse = await makeRequest('GET', '/auth/tokens', null, refreshResponse.access_token);
  console.log('Active tokens:', JSON.stringify(tokensResponse, null, 2));
  console.log('✅ Tokens list retrieved\n');

  // 4. Test de révocation d'un token spécifique
  console.log('4. Révocation du refresh token...');
  const revokeData = JSON.stringify({
    refresh_token: refreshResponse.refresh_token
  });

  const revokeResponse = await makeRequest('POST', '/auth/revoke', revokeData);
  console.log('Revoke response:', JSON.stringify(revokeResponse, null, 2));
  console.log('✅ Token revoked successfully\n');

  // 5. Test d'utilisation du token révoqué (doit échouer)
  console.log('5. Test avec token révoqué (doit échouer)...');
  const failRefreshData = JSON.stringify({
    refresh_token: refreshResponse.refresh_token
  });

  try {
    const failResponse = await makeRequest('POST', '/auth/refresh', failRefreshData);
    console.log('❌ Unexpected success with revoked token:', failResponse);
  } catch (error) {
    console.log('✅ Revoked token correctly rejected:', error.message);
  }

  console.log('\n=== Test terminé ===');
}

function makeRequest(method, path, data, token) {
  return new Promise((resolve, reject) => {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (data) {
      headers['Content-Length'] = Buffer.byteLength(data);
    }

    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: headers
    };

    const req = http.request(options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseData);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed);
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${parsed.message || responseData}`));
          }
        } catch (e) {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(responseData);
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${responseData}`));
          }
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(data);
    }
    req.end();
  });
}

// Exécuter le test
testRefreshToken().catch(console.error);