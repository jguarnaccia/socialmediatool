// pages/api/social-auth/urls.js
// Generate OAuth URLs for social media platforms

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get environment variables
    const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
    const TIKTOK_CLIENT_ID = process.env.TIKTOK_CLIENT_ID;
    const YOUTUBE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
    const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID;
    const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    
    // Define redirect URIs for each platform
    const INSTAGRAM_REDIRECT_URI = `${BASE_URL}/api/oauth/instagram/callback`;
    const TIKTOK_REDIRECT_URI = `${BASE_URL}/api/oauth/tiktok/callback`;
    const YOUTUBE_REDIRECT_URI = `${BASE_URL}/api/oauth/youtube/callback`;
    const LINKEDIN_REDIRECT_URI = `${BASE_URL}/api/oauth/linkedin/callback`;
    const FACEBOOK_REDIRECT_URI = `${BASE_URL}/api/oauth/facebook/callback`;

    // Generate state parameter for security
    const state = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const userId = req.query.userId || 'default_user';
    const stateWithUser = Buffer.from(JSON.stringify({ state, userId })).toString('base64');

    const urls = {};

    // Instagram Business OAuth URL (via Facebook)
    if (FACEBOOK_APP_ID) {
      const scopes = [
        'pages_show_list',              // List user's Facebook pages (basic permission)
        'pages_read_engagement',        // Read page engagement data
        'instagram_basic',             // Basic Instagram account access
        'instagram_content_publish'    // Publish content to Instagram
      ];
      
      urls.instagram = {
        url: `https://www.facebook.com/v18.0/dialog/oauth?` + 
             `client_id=${FACEBOOK_APP_ID}&` +
             `redirect_uri=${encodeURIComponent(INSTAGRAM_REDIRECT_URI)}&` +
             `scope=${encodeURIComponent(scopes.join(','))}&` +
             `response_type=code&` +
             `state=${stateWithUser}`,
        state: stateWithUser
      };
    }

    // Facebook Pages OAuth URL
    if (FACEBOOK_APP_ID) {
      const facebookScopes = [
        'pages_show_list',
        'pages_manage_posts',
        'pages_read_engagement'
      ];
      
      urls.facebook = {
        url: `https://www.facebook.com/v18.0/dialog/oauth?` + 
             `client_id=${FACEBOOK_APP_ID}&` +
             `redirect_uri=${encodeURIComponent(FACEBOOK_REDIRECT_URI)}&` +
             `scope=${encodeURIComponent(facebookScopes.join(','))}&` +
             `response_type=code&` +
             `state=${stateWithUser}`,
        state: stateWithUser
      };
    }

    // TikTok OAuth URL
    if (TIKTOK_CLIENT_ID) {
      urls.tiktok = {
        url: `https://www.tiktok.com/auth/authorize/?` +
             `client_key=${TIKTOK_CLIENT_ID}&` +
             `response_type=code&` +
             `scope=user.info.basic,video.publish&` +
             `redirect_uri=${encodeURIComponent(TIKTOK_REDIRECT_URI)}&` +
             `state=${stateWithUser}`,
        state: stateWithUser
      };
    }

    // YouTube OAuth URL (Google)
    if (YOUTUBE_CLIENT_ID) {
      urls.youtube = {
        url: `https://accounts.google.com/oauth2/v2/auth?` +
             `client_id=${YOUTUBE_CLIENT_ID}&` +
             `redirect_uri=${encodeURIComponent(YOUTUBE_REDIRECT_URI)}&` +
             `scope=https://www.googleapis.com/auth/youtube.upload%20https://www.googleapis.com/auth/youtube&` +
             `response_type=code&` +
             `access_type=offline&` +
             `state=${stateWithUser}`,
        state: stateWithUser
      };
    }

    // LinkedIn OAuth URL - Use approved Sign In with LinkedIn scopes
    if (LINKEDIN_CLIENT_ID) {
      urls.linkedin = {
        url: `https://www.linkedin.com/oauth/v2/authorization?` +
             `response_type=code&` +
             `client_id=${LINKEDIN_CLIENT_ID}&` +
             `redirect_uri=${encodeURIComponent(LINKEDIN_REDIRECT_URI)}&` +
             `scope=openid%20profile%20email&` +
             `state=${stateWithUser}`,
        state: stateWithUser
      };
    }

    // If no credentials are configured, return demo URLs for development
    if (Object.keys(urls).length === 0) {
      return res.status(200).json({
        success: true,
        urls: {
          instagram: { url: '#demo-instagram-oauth', state: 'demo' },
          facebook: { url: '#demo-facebook-oauth', state: 'demo' },
          tiktok: { url: '#demo-tiktok-oauth', state: 'demo' },
          youtube: { url: '#demo-youtube-oauth', state: 'demo' },
          linkedin: { url: '#demo-linkedin-oauth', state: 'demo' }
        },
        message: 'Demo URLs - Configure environment variables for production'
      });
    }

    console.log(`✅ Generated OAuth URLs for platforms: ${Object.keys(urls).join(', ')}`);
    
    return res.status(200).json({
      success: true,
      urls,
      available_platforms: Object.keys(urls),
      configured_credentials: {
        facebook: !!FACEBOOK_APP_ID,
        tiktok: !!TIKTOK_CLIENT_ID,
        youtube: !!YOUTUBE_CLIENT_ID,
        linkedin: !!LINKEDIN_CLIENT_ID
      }
    });

  } catch (error) {
    console.error('❌ Error generating OAuth URLs:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Failed to generate OAuth URLs',
      details: error.message 
    });
  }
}