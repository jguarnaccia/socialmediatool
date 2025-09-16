// TikTok OAuth Callback Handler
// Handles the redirect from TikTok after user authorization

export default async function handler(req, res) {
  const { code, state, error, error_description } = req.query;
  
  // Handle OAuth errors
  if (error) {
    console.error('❌ TikTok OAuth callback error:', error, error_description);
    const errorParams = new URLSearchParams({
      error: error,
      error_description: error_description || 'TikTok authorization failed',
      platform: 'tiktok'
    });
    return res.redirect(`/?error=oauth_failed&${errorParams.toString()}#scheduler`);
  }
  
  // Check for required parameters
  if (!code || !state) {
    console.error('❌ Missing authorization code or state in TikTok callback');
    return res.redirect('/?error=oauth_invalid&platform=tiktok#scheduler');
  }
  
  try {
    // Decode state to get userId
    let stateData;
    try {
      stateData = JSON.parse(Buffer.from(state, 'base64').toString());
    } catch (e) {
      console.error('❌ Invalid state parameter in TikTok callback');
      return res.redirect('/?error=oauth_invalid_state&platform=tiktok#scheduler');
    }
    
    console.log(`🔄 Processing TikTok callback for user: ${stateData.userId}`);
    
    // Forward the authorization code to our token exchange endpoint
    const tokenExchangeResponse = await fetch(`${req.headers.origin || 'http://localhost:3000'}/api/oauth/tiktok`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, state, userId: stateData.userId })
    });
    
    const result = await tokenExchangeResponse.json();
    
    if (result.success) {
      console.log(`✅ TikTok OAuth completed successfully for ${result.displayName}`);
      
      const successParams = new URLSearchParams({
        platform: 'tiktok',
        username: result.username || result.displayName,
        display_name: result.displayName,
        followers: result.followerCount || 0,
        videos: result.videoCount || 0,
        success: 'true'
      });
      
      return res.redirect(`/?oauth_success=tiktok&${successParams.toString()}#scheduler`);
    } else {
      console.error('❌ TikTok token exchange failed:', result.error);
      
      const errorParams = new URLSearchParams({
        error: result.error || 'Token exchange failed',
        details: result.details || 'Unknown error',
        platform: 'tiktok'
      });
      
      return res.redirect(`/?error=oauth_failed&${errorParams.toString()}#scheduler`);
    }
    
  } catch (error) {
    console.error('❌ TikTok callback processing error:', error);
    return res.redirect(`/?error=oauth_failed&platform=tiktok&details=${encodeURIComponent(error.message)}#scheduler`);
  }
}