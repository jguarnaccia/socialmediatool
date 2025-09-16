// Token Permission Debugger
// pages/api/debug/token-permissions.js

export default async function handler(req, res) {
  const { userAccessToken } = req.body;

  if (!userAccessToken) {
    return res.status(400).json({ error: 'User access token required' });
  }

  try {
    const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
    const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET;

    console.log('🔍 DEBUGGING TOKEN PERMISSIONS');
    console.log('================================');

    // Test 1: What permissions does this token actually have?
    const debugTokenUrl = `https://graph.facebook.com/v18.0/debug_token?input_token=${userAccessToken}&access_token=${FACEBOOK_APP_ID}|${FACEBOOK_APP_SECRET}`;
    
    const debugResponse = await fetch(debugTokenUrl);
    const debugData = await debugResponse.json();
    
    console.log('🔐 TOKEN DEBUG DATA:');
    console.log(JSON.stringify(debugData, null, 2));

    // Test 2: What does the user endpoint return?
    const userResponse = await fetch(`https://graph.facebook.com/v18.0/me?access_token=${userAccessToken}`);
    const userData = await userResponse.json();
    
    console.log('👤 USER DATA:');
    console.log(JSON.stringify(userData, null, 2));

    // Test 3: Try pages with different parameters
    const pagesWithFields = await fetch(
      `https://graph.facebook.com/v18.0/me/accounts?fields=id,name,access_token,category&access_token=${userAccessToken}`
    );
    const pagesFieldsData = await pagesWithFields.json();
    
    console.log('📊 PAGES WITH FIELDS:');
    console.log(JSON.stringify(pagesFieldsData, null, 2));

    // Test 4: Check if user has any pages at all (different endpoint)
    const userPagesResponse = await fetch(
      `https://graph.facebook.com/v18.0/me?fields=accounts&access_token=${userAccessToken}`
    );
    const userPagesData = await userPagesResponse.json();
    
    console.log('📄 USER PAGES ENDPOINT:');
    console.log(JSON.stringify(userPagesData, null, 2));

    return res.json({
      success: true,
      tokenPermissions: debugData,
      userData: userData,
      pagesWithFields: pagesFieldsData,
      userPagesEndpoint: userPagesData,
      diagnosis: {
        hasValidToken: !!debugData.data,
        tokenScopes: debugData.data?.scopes || [],
        hasPages: pagesFieldsData.data?.length > 0,
        userId: userData.id,
        userName: userData.name
      }
    });

  } catch (error) {
    console.error('❌ Token debug failed:', error);
    return res.status(500).json({
      error: 'Token debug failed',
      details: error.message
    });
  }
}