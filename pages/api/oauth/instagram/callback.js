// Instagram OAuth Callback Handler v1.8.0
// Handles the redirect from Facebook after user authorization for Instagram Business

export default async function handler(req, res) {
  const { code, state, error, error_description } = req.query;
  
  // Handle OAuth errors
  if (error) {
    console.error('❌ Instagram OAuth callback error:', error, error_description);
    
    // Redirect back to app with error
    const errorParams = new URLSearchParams({
      error: error,
      error_description: error_description || 'Instagram authorization failed',
      platform: 'instagram'
    });
    
    return res.redirect(`/?error=oauth_failed&${errorParams.toString()}#scheduler`);
  }
  
  // Check for required parameters
  if (!code || !state) {
    console.error('❌ Missing authorization code or state in Instagram callback');
    return res.redirect('/?error=oauth_invalid&platform=instagram#scheduler');
  }
  
  try {
    // Decode state to get userId
    let stateData;
    try {
      stateData = JSON.parse(Buffer.from(state, 'base64').toString());
    } catch (e) {
      console.error('❌ Invalid state parameter in Instagram callback');
      return res.redirect('/?error=oauth_invalid_state&platform=instagram#scheduler');
    }
    
    console.log(`🔄 Processing Instagram callback for user: ${stateData.userId}`);
    
    // Forward the authorization code to our token exchange endpoint
    const tokenExchangeResponse = await fetch(`${req.headers.origin || 'http://localhost:3000'}/api/oauth/instagram`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        code,
        state,
        userId: stateData.userId
      })
    });
    
    const result = await tokenExchangeResponse.json();
    
    if (result.success) {
      console.log(`✅ Instagram OAuth completed successfully for @${result.username}`);
      
      // Redirect back to app with success
      const successParams = new URLSearchParams({
        platform: 'instagram',
        username: result.username,
        account_type: result.accountType,
        followers: result.followersCount || 0,
        success: 'true'
      });
      
      return res.redirect(`/?oauth_success=instagram&${successParams.toString()}#scheduler`);
    } else {
      console.error('❌ Instagram token exchange failed:', result.error);
      
      // Redirect back to app with error
      const errorParams = new URLSearchParams({
        error: result.error || 'Token exchange failed',
        details: result.details || 'Unknown error',
        platform: 'instagram'
      });
      
      // If no business account found, provide helpful redirect
      if (result.error.includes('No Instagram Business accounts found')) {
        return res.redirect(`/?error=no_business_account&platform=instagram&solution=convert_to_business#scheduler`);
      }
      
      return res.redirect(`/?error=oauth_failed&${errorParams.toString()}#scheduler`);
    }
    
  } catch (error) {
    console.error('❌ Instagram callback processing error:', error);
    
    // Redirect back to app with error
    return res.redirect(`/?error=oauth_failed&platform=instagram&details=${encodeURIComponent(error.message)}#scheduler`);
  }
}
