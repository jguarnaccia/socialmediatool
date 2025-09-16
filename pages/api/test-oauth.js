// OAuth Test Script - pages/api/test-oauth.js
// Test OAuth URL generation and account connectivity

export default async function handler(req, res) {
  try {
    console.log('🧪 Testing OAuth setup...');
    
    // Test 1: Check environment variables
    const envCheck = {
      FACEBOOK_APP_ID: !!process.env.FACEBOOK_APP_ID,
      FACEBOOK_APP_SECRET: !!process.env.FACEBOOK_APP_SECRET,
      INSTAGRAM_REDIRECT_URI: !!process.env.INSTAGRAM_REDIRECT_URI,
      TIKTOK_CLIENT_ID: !!process.env.TIKTOK_CLIENT_ID,
      LINKEDIN_CLIENT_ID: !!process.env.LINKEDIN_CLIENT_ID,
      YOUTUBE_CLIENT_ID: !!process.env.YOUTUBE_CLIENT_ID
    };
    
    console.log('📋 Environment Variables Check:', envCheck);
    
    // Test 2: Generate OAuth URLs
    const urlsResponse = await fetch(`${req.headers.origin || 'http://localhost:3000'}/api/social-auth/urls?userId=test_user`);
    const urlsData = await urlsResponse.json();
    
    console.log('🔗 OAuth URLs Response:', urlsData);
    
    // Test 3: Check database connectivity
    let dbTest = { working: false };
    try {
      const accountsResponse = await fetch(`${req.headers.origin || 'http://localhost:3000'}/api/social-auth/accounts?userId=test_user`);
      const accountsData = await accountsResponse.json();
      dbTest = {
        working: true,
        accountsCount: accountsData.accounts?.length || 0,
        accounts: accountsData.accounts || []
      };
      console.log('💾 Database Test:', dbTest);
    } catch (error) {
      console.error('❌ Database test failed:', error);
      dbTest = { working: false, error: error.message };
    }
    
    // Test 4: Check file system permissions
    const fs = require('fs');
    const path = require('path');
    let fsTest = { working: false };
    
    try {
      const dataDir = path.join(process.cwd(), 'data');
      const testFile = path.join(dataDir, 'test.txt');
      
      // Create data directory if it doesn't exist
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      
      // Test write permissions
      fs.writeFileSync(testFile, 'test data');
      const testData = fs.readFileSync(testFile, 'utf8');
      fs.unlinkSync(testFile); // Clean up
      
      fsTest = {
        working: true,
        canWrite: testData === 'test data',
        dataDir: dataDir
      };
    } catch (error) {
      fsTest = { working: false, error: error.message };
    }
    
    console.log('📁 File System Test:', fsTest);
    
    // Test Results Summary
    const results = {
      timestamp: new Date().toISOString(),
      environment: {
        node_env: process.env.NODE_ENV,
        working_credentials: Object.values(envCheck).filter(Boolean).length,
        total_platforms: Object.keys(envCheck).length
      },
      oauth_urls: {
        success: urlsData.success,
        available_platforms: urlsData.available_platforms || [],
        configured_platforms: Object.keys(urlsData.configured_credentials || {}).filter(key => urlsData.configured_credentials[key])
      },
      database: dbTest,
      file_system: fsTest,
      ready_platforms: []
    };
    
    // Determine which platforms are ready to use
    if (envCheck.FACEBOOK_APP_ID && envCheck.FACEBOOK_APP_SECRET) {
      results.ready_platforms.push('Instagram Business', 'Facebook Pages');
    }
    if (envCheck.TIKTOK_CLIENT_ID) {
      results.ready_platforms.push('TikTok');
    }
    if (envCheck.LINKEDIN_CLIENT_ID) {
      results.ready_platforms.push('LinkedIn');
    }
    if (envCheck.YOUTUBE_CLIENT_ID) {
      results.ready_platforms.push('YouTube');
    }
    
    // Overall status
    const allSystemsWorking = dbTest.working && fsTest.working && urlsData.success;
    const hasWorkingCredentials = results.ready_platforms.length > 0;
    
    results.overall_status = {
      systems_operational: allSystemsWorking,
      oauth_ready: hasWorkingCredentials,
      ready_for_production: allSystemsWorking && hasWorkingCredentials,
      message: allSystemsWorking && hasWorkingCredentials 
        ? '✅ OAuth system is fully operational and ready for user connections!'
        : '⚙️ OAuth system needs configuration or has issues'
    };
    
    return res.status(200).json({
      success: true,
      test_results: results,
      recommendations: [
        results.ready_platforms.length > 0 
          ? `✅ ${results.ready_platforms.join(', ')} ready for user connections`
          : '⚙️ Add OAuth credentials to .env.local file',
        
        dbTest.working 
          ? '✅ Database system working correctly'
          : '❌ Check file permissions for data directory',
          
        fsTest.working 
          ? '✅ File system permissions working'
          : '❌ Cannot write to data directory - check permissions',
          
        allSystemsWorking 
          ? '🚀 Ready to test OAuth flow with real users'
          : '🔧 Fix system issues before testing OAuth'
      ]
    });
    
  } catch (error) {
    console.error('❌ OAuth test failed:', error);
    return res.status(500).json({
      success: false,
      error: 'OAuth test failed',
      details: error.message,
      stack: error.stack
    });
  }
}