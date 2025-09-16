// Debug endpoint to test Facebook Graph API directly
// This helps us understand what Facebook returns for your account

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { access_token } = req.query;
    
    if (!access_token) {
      return res.status(400).json({ 
        error: 'Access token required',
        instructions: [
          '1. Go to https://developers.facebook.com/tools/explorer',
          '2. Select your app (Post Spark)',
          '3. Get User Access Token with pages_show_list permission',
          '4. Call this endpoint with ?access_token=YOUR_TOKEN'
        ]
      });
    }

    console.log(`🔍 Testing Facebook Graph API with token: ${access_token.substring(0, 20)}...`);

    // Test 1: Get user info
    const userResponse = await fetch(`https://graph.facebook.com/v18.0/me?access_token=${access_token}`);
    const userData = await userResponse.json();
    
    console.log('👤 User Data:', userData);

    // Test 2: Get user's pages
    const pagesResponse = await fetch(`https://graph.facebook.com/v18.0/me/accounts?access_token=${access_token}`);
    const pagesData = await pagesResponse.json();
    
    console.log('📄 Pages Data:', pagesData);

    // Test 3: Get user's permissions
    const permissionsResponse = await fetch(`https://graph.facebook.com/v18.0/me/permissions?access_token=${access_token}`);
    const permissionsData = await permissionsResponse.json();
    
    console.log('🔐 Permissions Data:', permissionsData);

    return res.json({
      success: true,
      debug: {
        user: userData,
        pages: pagesData,
        permissions: permissionsData
      },
      analysis: {
        hasPages: pagesData.data && pagesData.data.length > 0,
        pageCount: pagesData.data ? pagesData.data.length : 0,
        userInfo: userData.name || userData.id,
        grantedPermissions: permissionsData.data ? permissionsData.data.filter(p => p.status === 'granted').map(p => p.permission) : []
      }
    });

  } catch (error) {
    console.error('❌ Debug test error:', error);
    return res.status(500).json({ 
      error: 'Debug test failed',
      details: error.message 
    });
  }
}
