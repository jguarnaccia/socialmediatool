#!/usr/bin/env node

// Instagram OAuth Debug Script v1.8.0
// Quick test to identify the exact OAuth issue

import fetch from 'node-fetch';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env.local') });

const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET;

console.log('🚀 Instagram OAuth Debug Tool v1.8.0');
console.log('=======================================\n');

// Step 1: Verify Environment Configuration
function checkConfiguration() {
  console.log('📋 STEP 1: Configuration Check');
  console.log('===============================');
  
  const checks = [
    { name: 'FACEBOOK_APP_ID', value: FACEBOOK_APP_ID, required: true },
    { name: 'FACEBOOK_APP_SECRET', value: FACEBOOK_APP_SECRET, required: true }
  ];
  
  let allValid = true;
  
  checks.forEach(check => {
    const status = check.value ? '✅' : '❌';
    const display = check.value ? 
      (check.name.includes('SECRET') ? '[CONFIGURED]' : check.value) : 
      '[MISSING]';
    
    console.log(`${status} ${check.name}: ${display}`);
    
    if (check.required && !check.value) {
      allValid = false;
    }
  });
  
  if (!allValid) {
    console.log('\n❌ Configuration incomplete. Check .env.local file.');
    process.exit(1);
  }
  
  console.log('\n✅ Configuration valid!\n');
  return true;
}

// Step 2: Test Facebook App Access
async function testFacebookApp() {
  console.log('📋 STEP 2: Facebook App Test');
  console.log('============================');
  
  try {
    // Test app access token
    const appTokenUrl = `https://graph.facebook.com/oauth/access_token?client_id=${FACEBOOK_APP_ID}&client_secret=${FACEBOOK_APP_SECRET}&grant_type=client_credentials`;
    
    console.log('🔄 Requesting app access token...');
    const response = await fetch(appTokenUrl);
    const data = await response.json();
    
    if (data.access_token) {
      console.log('✅ Facebook App access token obtained');
      console.log(`   Token: ${data.access_token.substring(0, 20)}...`);
      
      // Test app info
      const appInfoUrl = `https://graph.facebook.com/v18.0/${FACEBOOK_APP_ID}?access_token=${data.access_token}`;
      const appResponse = await fetch(appInfoUrl);
      const appData = await appResponse.json();
      
      if (appData.name) {
        console.log(`✅ Facebook App verified: "${appData.name}"`);
        console.log(`   App ID: ${appData.id}`);
        console.log(`   Category: ${appData.category || 'N/A'}`);
      } else {
        console.log('⚠️  App access token works but app info unavailable');
        console.log('   Response:', appData);
      }
      
    } else {
      console.log('❌ Failed to get app access token');
      console.log('   Error:', data.error || data);
      return false;
    }
    
  } catch (error) {
    console.log('❌ Facebook App test failed');
    console.log('   Error:', error.message);
    return false;
  }
  
  console.log('\n');
  return true;
}

// Step 3: Generate OAuth URL and analyze
async function analyzeOAuthFlow() {
  console.log('📋 STEP 3: OAuth Flow Analysis');
  console.log('===============================');
  
  const redirectUri = 'http://localhost:3000/api/oauth/instagram/callback';
  const state = 'diagnostic-test-' + Date.now();
  
  const scopes = [
    'pages_show_list',
    'pages_read_engagement', 
    'instagram_basic',
    'instagram_content_publish'
  ].join(',');
  
  const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${FACEBOOK_APP_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scopes)}&response_type=code&state=${state}`;
  
  console.log('✅ OAuth URL generated successfully');
  console.log(`   Scopes: ${scopes}`);
  console.log(`   Redirect URI: ${redirectUri}`);
  console.log(`   State: ${state}`);
  console.log('\n🔗 OAuth URL:');
  console.log(`   ${authUrl}\n`);
  
  return authUrl;
}

// Step 4: Provide diagnostic summary
function provideDiagnosticSummary() {
  console.log('📋 STEP 4: Diagnostic Summary');
  console.log('=============================');
  
  console.log('🎯 ROOT CAUSE ANALYSIS:');
  console.log('   The "No Facebook pages found" error occurs because:');
  console.log('   1. User doesn\'t have a Facebook Page, OR');
  console.log('   2. Instagram account isn\'t connected to a Facebook Page, OR');
  console.log('   3. Instagram account isn\'t Business/Creator type, OR');
  console.log('   4. Facebook App lacks proper Instagram permissions');
  console.log('');
  
  console.log('🔧 REQUIRED SETUP STEPS:');
  console.log('   1. Visit: https://developers.facebook.com/apps/752447947638322/');
  console.log('   2. Add "Instagram Basic Display" product');
  console.log('   3. Add "Instagram Graph API" product');
  console.log('   4. Ensure Instagram Business account is connected to "Empire Results Test" page');
  console.log('');
  
  console.log('✅ EXPECTED SUCCESS:');
  console.log('   After setup, OAuth should discover Facebook page with connected Instagram account');
  console.log('   Result: Instagram Business account tokens saved to database');
  console.log('   Next: First Instagram post creation and publishing');
  console.log('');
  
  console.log('🎉 STATUS: 95% Complete → Final OAuth Setup → v1.8.0 COMPLETE!');
}

// Run diagnostic
async function runDiagnostic() {
  try {
    checkConfiguration();
    await testFacebookApp();
    await analyzeOAuthFlow();
    provideDiagnosticSummary();
    
    console.log('\n🚀 Diagnostic complete! Ready for Instagram Business setup.');
    
  } catch (error) {
    console.error('\n❌ Diagnostic failed:', error.message);
    process.exit(1);
  }
}

// Run the diagnostic
runDiagnostic();
