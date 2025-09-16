#!/usr/bin/env node

// Quick local test script for TikTok Creator Analysis Tool
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🎯 TikTok Creator Analysis Tool - Local Test');
console.log('='.repeat(50));

rl.question('Enter a TikTok username to test (or press Enter for "nike"): ', async (username) => {
  const testUsername = username.trim() || 'nike';
  
  console.log(`\n🔍 Testing analysis for: @${testUsername}`);
  console.log('📡 Making request to local API...\n');
  
  try {
    const fetch = require('node-fetch');
    const response = await fetch('http://localhost:3000/api/analyze-tiktok', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username: testUsername })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    // Display results
    console.log('✅ Analysis Complete!');
    console.log('='.repeat(30));
    console.log(`👤 Creator: ${data.profile?.username || testUsername}`);
    console.log(`👥 Followers: ${data.profile?.followers || 'N/A'}`);
    console.log(`📈 Engagement: ${data.profile?.engagement || 'N/A'}`);
    console.log(`👁️  Avg Views: ${data.profile?.avgViews || 'N/A'}`);
    console.log(`🎬 Videos Analyzed: ${data.videosAnalyzed || 0}`);
    console.log(`🔴 Analysis Type: ${data.analysisType || 'Unknown'}`);
    console.log(`🌐 API Used: ${data.apiUsed || 'Unknown'}`);
    
    if (data.keySuccessFactors && data.keySuccessFactors.length > 0) {
      console.log(`\\n🎯 Success Factors:`);
      data.keySuccessFactors.forEach((factor, i) => {
        console.log(`   ${i + 1}. ${factor}`);
      });
    }
    
    if (data.viralHookPatterns?.theirTopHooks && data.viralHookPatterns.theirTopHooks.length > 0) {
      console.log(`\\n🔥 Top Hooks:`);
      data.viralHookPatterns.theirTopHooks.slice(0, 2).forEach((hook, i) => {
        console.log(`   ${i + 1}. "${hook}"`);
      });
    }
    
    if (data.themes && data.themes.length > 0) {
      console.log(`\\n📋 Content Themes: ${data.themes.join(', ')}`);
    }
    
    console.log(`\\n🐛 Debug: ${data.debug || 'No debug info'}`);
    
    // Check for the fixed keySuccessFactors structure
    const hasKeySuccessFactors = !!(
      data.keySuccessFactors || 
      data.mimicStrategy?.keySuccessFactors || 
      data.analysis?.keySuccessFactors
    );
    
    console.log(`\\n✨ Key Success Factors Fix: ${hasKeySuccessFactors ? '✅ WORKING' : '❌ MISSING'}`);
    
    if (data.analysisType?.includes('LIVE REAL DATA')) {
      console.log('🎉 SUCCESS: Using real TikTok data!');
    } else {
      console.log('ℹ️  Using intelligent generation (add API keys for real data)');
    }
    
  } catch (error) {
    console.log('❌ Test failed:', error.message);
    console.log('\\n🔧 Troubleshooting:');
    console.log('1. Make sure you\\'re running: npm run dev');
    console.log('2. Check that the server is running on http://localhost:3000');
    console.log('3. Verify your API keys are set in .env.local');
  }
  
  console.log('\\n' + '='.repeat(50));
  rl.close();
});
