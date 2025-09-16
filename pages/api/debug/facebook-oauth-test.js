// Facebook OAuth Test - Direct API Testing
// This creates a simple OAuth flow that immediately tests Facebook Graph API

export default async function handler(req, res) {
  try {
    const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
    
    if (!FACEBOOK_APP_ID) {
      return res.status(500).json({ error: 'Facebook App ID not configured' });
    }

    // Create a test OAuth URL that redirects back to our test handler
    const testState = 'debug_test_' + Date.now();
    const redirectUri = `http://localhost:3000/api/debug/facebook-oauth-callback`;
    
    const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
      `client_id=${FACEBOOK_APP_ID}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=pages_show_list&` +
      `response_type=code&` +
      `state=${testState}`;

    // Redirect user to Facebook OAuth
    return res.redirect(authUrl);

  } catch (error) {
    console.error('❌ Facebook OAuth test error:', error);
    return res.status(500).json({ 
      error: 'Failed to start Facebook test',
      details: error.message 
    });
  }
}
