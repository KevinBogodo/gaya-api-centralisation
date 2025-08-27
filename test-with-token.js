const http = require('http');

// Test de l'endpoint GET /apis avec token
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFkbWluQGdheWEubG9jYWwiLCJzdWIiOiJjbWV0dTdqemUwMDExNGY0NjRsbmhtMDNsIiwicm9sZXMiOlsic3VwZXJfYWRtaW4iXSwiaWF0IjoxNzU2MjkzNzgwLCJleHAiOjE3NTY4OTg1ODB9.jqTnz9EnbvrXLraG_3PxctSB0r1HS75aZO05GGIiz6E';

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/apis?page=1&size=10',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Accept-Language': 'fr',
    'Authorization': `Bearer ${token}`
  }
};

console.log('Testing GET /apis endpoint with token...');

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