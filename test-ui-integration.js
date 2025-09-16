#!/usr/bin/env node

// Test script to verify UI integration for v1.8.0
console.log('🔍 Testing UI Integration for Social Media Scheduler v1.8.0\n');

const http = require('http');

// Test the accounts API endpoint
function testAPI(path, callback) {
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: path,
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    }
  };

  const req = http.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const jsonData = JSON.parse(data);
        callback(null, jsonData);
      } catch (err) {
        callback(err, data);
      }
    });
  });

  req.on('error', (err) => {
    callback(err);
  });

  req.end();
}

async function runTests() {
  console.log('📡 Testing /api/social-auth/accounts endpoint...\n');
  
  testAPI('/api/social-auth/accounts', (err, data) => {
    if (err) {
      console.error('❌ API Error:', err.message);
      console.log('Make sure the development server is running with: npm run dev\n');
      return;
    }

    console.log('✅ API Response received!\n');
    console.log('Response data:', JSON.stringify(data, null, 2));
    
    if (data.success && data.accounts && data.accounts.length > 0) {
      const instagramAccount = data.accounts.find(acc => acc.platform === 'INSTAGRAM');
      
      if (instagramAccount) {
        console.log('\n🎉 SUCCESS: Instagram account found in API response!');
        console.log(`   Username: @${instagramAccount.username}`);
        console.log(`   Platform: ${instagramAccount.platform}`);
        console.log(`   Account ID: ${instagramAccount.userId}`);
        console.log(`   Connected: ${instagramAccount.connected}`);
        console.log('\n✅ UI Integration should now work correctly!');
        console.log('   - Connected account will show in Connections view');
        console.log('   - Create Post interface will be available');
        console.log('   - Instagram posting functionality enabled');
      } else {
        console.log('\n⚠️  No Instagram account found with platform "INSTAGRAM"');
        console.log('   Available platforms:', data.accounts.map(acc => acc.platform));
      }
    } else {
      console.log('\n❌ No accounts found in response');
      console.log('   Response:', data);
    }
  });
}

runTests();
