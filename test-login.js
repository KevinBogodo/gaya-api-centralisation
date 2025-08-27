const http = require('http');

// Test simple de login pour vérifier que les refresh tokens sont retournés
const loginData = JSON.stringify({
  email: 'admin@gaya.local',
  password: 'admin123'
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(loginData)
  }
};

console.log('Testing login with refresh token...');

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Response body:');
    try {
      const parsed = JSON.parse(data);
      console.log(JSON.stringify(parsed, null, 2));
      
      if (parsed.access_token && parsed.refresh_token) {
        console.log('\n✅ Login successful - Both access_token and refresh_token received!');
        console.log('Access token:', parsed.access_token.substring(0, 50) + '...');
        console.log('Refresh token:', parsed.refresh_token.substring(0, 50) + '...');
        console.log('Expires in:', parsed.expires_in, 'seconds');
      } else {
        console.log('\n❌ Missing tokens in response');
      }
    } catch (e) {
      console.log(data);
    }
  });
});

req.on('error', (error) => {
  console.error('Error:', error.message);
});

req.write(loginData);
req.end();