const http = require('http');

// Test de l'endpoint GET /apis (public)
const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/apis?page=1&size=10',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Accept-Language': 'fr'
  }
};

console.log('Testing GET /apis endpoint...');

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  console.log(`Headers: ${JSON.stringify(res.headers, null, 2)}`);

  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('Response body:');
    try {
      const parsed = JSON.parse(data);
      console.log(JSON.stringify(parsed, null, 2));
    } catch (e) {
      console.log(data);
    }
  });
});

req.on('error', (error) => {
  console.error('Error:', error.message);
});

req.end();