const http = require('http');

console.log('🔍 Running Local Backend Diagnostics...');
console.log('Testing connection to http://127.0.0.1:5000/ ...\n');

const req = http.get('http://127.0.0.1:5000/', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('✅ Connection Successful!');
    console.log(`Status Code: ${res.statusCode}`);
    console.log(`Response Body: ${data}\n`);
    console.log('🎉 Your backend is running perfectly on port 5000!');
    console.log('If you are still getting Network Error in the browser, please check if an ad-blocker or firewall is blocking browser requests to port 5000.');
    process.exit(0);
  });
});

req.on('error', (err) => {
  console.error('❌ Connection Failed!');
  console.error(`Error Code: ${err.code}`);
  console.error(`Error Message: ${err.message}\n`);
  console.log('💡 Troubleshoot instructions:');
  console.log('1. Make sure you ran "npm run dev" inside the "backend" folder.');
  console.log('2. Check your backend console logs for any startup crashes (e.g. port already in use).');
  process.exit(1);
});

req.end();
