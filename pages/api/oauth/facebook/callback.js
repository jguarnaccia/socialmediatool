// Facebook OAuth Callback Handler
// Handles the redirect from Facebook after user authorization

export default async function handler(req, res) {
  const { code, state, error, error_description } = req.query;
  
  // Handle OAuth errors
  if (error) {
    console.error('❌ Facebook OAuth callback error:', error, error_description);
    const errorParams = new URLSearchParams({
      error: error,
      error_description: error_description || 'Facebook authorization failed',
      platform: 'facebook'
    });
    return res.redirect(`/?error=oauth_failed&${errorParams.toString()}#scheduler`);
  }
  
  // Check for required parameters
  if (!code || !state) {
    console.error('❌ Missing authorization code or state in Facebook callback');
    return res.redirect('/?error=oauth_invalid&platform=facebook#scheduler');
  }
  
  try {
    // Decode state to get userId
    let stateData;
    try {
      stateData = JSON.parse(Buffer.from(state, 'base64').toString());
    } catch (e) {
      console.error('❌ Invalid state parameter in Facebook callback');
      return res.redirect('/?error=oauth_invalid_state&platform=facebook#scheduler');
    }
    
    console.log(`🔄 Processing Facebook callback for user: ${stateData.userId}`);
    
    // Forward the authorization code to our token exchange endpoint
    const tokenExchangeResponse = await fetch(`${req.headers.origin || 'http://localhost:3000'}/api/oauth/facebook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, state, userId: stateData.userId })
    });
    
    const result = await tokenExchangeResponse.json();
    
    if (result.success) {
      console.log(`✅ Facebook OAuth completed successfully for ${result.username}`);
      
      const successParams = new URLSearchParams({
        platform: 'facebook',
        username: result.username,
        page_id: result.pageId,
        category: result.category,
        success: 'true'
      });
      
      return res.redirect(`/?oauth_success=facebook&${successParams.toString()}#scheduler`);
    } else {
      console.error('❌ Facebook token exchange failed:', result.error);
      
      const errorParams = new URLSearchParams({
        error: result.error || 'Token exchange failed',
        details: result.details || 'Unknown error',
        platform: 'facebook'
      });
      
      return res.redirect(`/?error=oauth_failed&${errorParams.toString()}#scheduler`);
    }
    
  } catch (error) {
    console.error('❌ Facebook callback processing error:', error);
    return res.redirect(`/?error=oauth_failed&platform=facebook&details=${encodeURIComponent(error.message)}#scheduler`);
  }
}