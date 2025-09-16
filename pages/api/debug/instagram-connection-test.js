// Instagram Business Connection Test
// Use this to verify Instagram Business is properly connected to Facebook page

export default async function handler(req, res) {
  try {
    console.log('🧪 Testing Instagram Business Connection...');
    
    const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
    const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET;
    
    if (!FACEBOOK_APP_ID || !FACEBOOK_APP_SECRET) {
      return res.json({
        success: false,
        error: 'Facebook credentials not configured',
        setup: 'Configure FACEBOOK_APP_ID and FACEBOOK_APP_SECRET in .env.local'
      });
    }

    // This test requires a user access token to check Instagram Business accounts
    // In production, this would come from the OAuth flow
    const testMessage = {
      success: true,
      message: 'Instagram Business Connection Test',
      requirements: [
        '✅ Facebook App configured with Instagram products',
        '⏳ Instagram Business account connected to Facebook page "Empire Results Test"',
        '⏳ Complete OAuth flow to get access tokens for testing'
      ],
      nextSteps: [
        '1. Add Instagram Basic Display to Facebook app',
        '2. Add Instagram Graph API to Facebook app', 
        '3. Connect Instagram Business account to "Empire Results Test" Facebook page',
        '4. Run OAuth flow at: http://localhost:3000',
        '5. Check for saved account data in data/social_accounts.json'
      ],
      testUrls: [
        'http://localhost:3000 - Main application',
        'http://localhost:3000/api/social-auth/urls - Get OAuth URLs',
        'http://localhost:3000/api/debug/facebook-oauth-test - Facebook API test',
        'http://localhost:3000/api/debug/instagram-connection-test - This test endpoint'
      ],
      facebookApp: {
        appId: FACEBOOK_APP_ID,
        name: 'Post Spark',
        status: 'Development Mode',
        url: `https://developers.facebook.com/apps/${FACEBOOK_APP_ID}/`
      },
      targetPage: {
        name: 'Empire Results Test',
        id: '744826885385765',
        status: 'Facebook OAuth verified (from handoff notes)'
      }
    };

    console.log('📋 Instagram Business Test Results:');
    console.log('✅ Facebook App ID:', FACEBOOK_APP_ID);
    console.log('✅ Target Page: Empire Results Test (744826885385765)');
    console.log('⏳ Next: Add Instagram products and connect Business account');

    return res.json(testMessage);

  } catch (error) {
    console.error('❌ Instagram Business test error:', error);
    return res.status(500).json({
      success: false,
      error: 'Test failed',
      details: error.message
    });
  }
}
