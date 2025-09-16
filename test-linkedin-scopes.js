// test-linkedin-scopes.js - Quick test to check LinkedIn app configuration
// Run this with: node test-linkedin-scopes.js

require('dotenv').config({ path: '.env.local' });

const CLIENT_ID = process.env.LINKEDIN_CLIENT_ID;
const CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET;

console.log('🔍 LinkedIn App Configuration Test');
console.log('==================================');
console.log(`Client ID: ${CLIENT_ID}`);
console.log(`Client Secret: ${CLIENT_SECRET ? 'Present' : 'Missing'}`);
console.log('');

// Check what the LinkedIn app should be configured with
console.log('📋 Required LinkedIn App Setup:');
console.log('1. Go to: https://www.linkedin.com/developers/apps');
console.log(`2. Find your app with Client ID: ${CLIENT_ID}`);
console.log('3. Check the "Auth" tab for allowed scopes');
console.log('4. Check the "Products" tab for requested products');
console.log('');

console.log('🎯 Minimal Setup Requirements:');
console.log('• Redirect URI: http://localhost:3000/api/oauth/linkedin/callback');
console.log('• Required Product: "Sign In with LinkedIn using OpenID Connect" (for basic profile)');
console.log('• Optional Product: "Share on LinkedIn" (for posting - requires approval)');
console.log('');

console.log('⚠️  Current Status:');
console.log('• r_liteprofile scope is being rejected');
console.log('• This usually means the app needs products to be approved');
console.log('• LinkedIn has become much stricter about scope approvals');
console.log('');

console.log('🚀 Next Steps:');
console.log('1. Check if "Sign In with LinkedIn using OpenID Connect" is approved');
console.log('2. If not approved, request it in the Products tab');
console.log('3. LinkedIn may require app review for any data access');
console.log('');

console.log('💡 Alternative for Testing:');
console.log('• Use your personal LinkedIn developer account');
console.log('• Create a new test app specifically for development');
console.log('• LinkedIn gives more lenient access to developer accounts');
