#!/usr/bin/env node

// Quick API Test for v1.8.0 Integration
console.log('🔍 Testing Social Media Scheduler v1.8.0 API Integration\n');

const http = require('http');

function testAPI() {
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/social-auth/accounts',
    method: 'GET'
  };

  console.log('📡 Testing /api/social-auth/accounts endpoint...');
  
  const req = http.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        console.log('✅ API Response received!\n');
        
        if (response.success && response.accounts) {
          console.log(`📊 Found ${response.accounts.length} account(s):`);
          
          response.accounts.forEach((account, index) => {
            console.log(`\n   Account ${index + 1}:`);
            console.log(`   • Platform: ${account.platform}`);
            console.log(`   • Username: @${account.username}`);
            console.log(`   • Connected: ${account.connected}`);
            console.log(`   • Display Name: ${account.metadata?.displayName}`);
            console.log(`   • Followers: ${account.metadata?.followersCount}`);
          });

          // Check specifically for Instagram with uppercase format
          const instagramAccount = response.accounts.find(acc => acc.platform === 'INSTAGRAM');
          if (instagramAccount) {
            console.log('\n🎉 SUCCESS: Instagram account found with correct format!');
            console.log(`   Frontend components will now detect: @${instagramAccount.username}`);
            console.log('   ✅ UI Integration should work correctly');
          } else {
            console.log('\n❌ Instagram account not found with uppercase platform format');
            console.log('   Available platforms:', response.accounts.map(acc => acc.platform));
          }
          
        } else {
          console.log('❌ No accounts found in response');
        }
        
      } catch (err) {
        console.error('❌ Failed to parse response:', err.message);
        console.log('Raw response:', data);
      }
    });
  });

  req.on('error', (err) => {
    console.error('❌ API request failed:', err.message);
    console.log('\n💡 Make sure the development server is running:');
    console.log('   cd /Users/jeremiahg/Desktop/my-social-app');
    console.log('   npm run dev');
  });

  req.end();
}

// Test the API
testAPI();
