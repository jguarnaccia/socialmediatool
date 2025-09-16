// Debug endpoint to test Facebook Pages API directly
// pages/api/debug/facebook-pages.js

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { userAccessToken } = req.body;

  if (!userAccessToken) {
    return res.status(400).json({ error: 'User access token required' });
  }

  try {
    const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
    const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET;

    console.log('🔍 Testing Facebook Pages API access...');
    console.log(`📱 App ID: ${FACEBOOK_APP_ID}`);
    console.log(`🎫 User Token: ${userAccessToken.substring(0, 20)}...`);

    // Test 1: Basic pages call
    const pagesResponse = await fetch(
      `https://graph.facebook.com/v18.0/me/accounts?access_token=${userAccessToken}`
    );
    
    console.log(`📡 Pages API Status: ${pagesResponse.status}`);
    const pagesData = await pagesResponse.json();
    console.log('📊 Pages Response:', JSON.stringify(pagesData, null, 2));

    // Test 2: Get user info
    const userResponse = await fetch(
      `https://graph.facebook.com/v18.0/me?access_token=${userAccessToken}`
    );
    
    const userData = await userResponse.json();
    console.log('👤 User Data:', JSON.stringify(userData, null, 2));

    // Test 3: Check token permissions
    const debugResponse = await fetch(
      `https://graph.facebook.com/v18.0/debug_token?input_token=${userAccessToken}&access_token=${FACEBOOK_APP_ID}|${FACEBOOK_APP_SECRET}`
    );
    
    const debugData = await debugResponse.json();
    console.log('🔐 Token Debug:', JSON.stringify(debugData, null, 2));

    // Test 4: Try alternative pages endpoint
    const altPagesResponse = await fetch(
      `https://graph.facebook.com/v18.0/me?fields=accounts&access_token=${userAccessToken}`
    );
    
    const altPagesData = await altPagesResponse.json();
    console.log('🔄 Alternative Pages:', JSON.stringify(altPagesData, null, 2));

    return res.json({
      success: true,
      tests: {
        pages: {
          status: pagesResponse.status,
          data: pagesData
        },
        user: {
          status: userResponse.status,
          data: userData
        },
        tokenDebug: {
          status: debugResponse.status,
          data: debugData
        },
        alternativePages: {
          status: altPagesResponse.status,
          data: altPagesData
        }
      }
    });

  } catch (error) {
    console.error('❌ Debug test failed:', error);
    return res.status(500).json({
      error: 'Debug test failed',
      details: error.message
    });
  }
}