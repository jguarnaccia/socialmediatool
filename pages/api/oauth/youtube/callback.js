// pages/api/oauth/youtube/callback.js
export default async function handler(req, res) {
  const { code, state, error, error_description } = req.query;

  // Handle OAuth errors
  if (error) {
    console.error('YouTube OAuth error:', { error, error_description });
    return res.redirect(`/?error=youtube_auth_failed&details=${encodeURIComponent(error_description || error)}`);
  }

  if (!code) {
    console.error('No authorization code received');
    return res.redirect(`/?error=no_auth_code`);
  }

  try {
    // Verify state parameter for CSRF protection
    const cookies = req.headers.cookie;
    const storedState = cookies?.split(';')
      .find(cookie => cookie.trim().startsWith('youtube_oauth_state='))
      ?.split('=')[1];
    
    const codeVerifier = cookies?.split(';')
      .find(cookie => cookie.trim().startsWith('youtube_code_verifier='))
      ?.split('=')[1];

    if (!storedState || storedState !== state || !codeVerifier) {
      console.error('State parameter mismatch or missing code verifier:', { 
        stored: storedState, 
        received: state, 
        hasVerifier: !!codeVerifier 
      });
      return res.redirect(`/?error=invalid_state`);
    }

    // Exchange authorization code for access token
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        code: code,
        grant_type: 'authorization_code',
        redirect_uri: `${process.env.NEXT_PUBLIC_BASE_URL}/api/oauth/youtube/callback`,
        code_verifier: codeVerifier, // PKCE verification
      }),
    });

    const tokenData = await tokenResponse.json();
    
    console.log('YouTube token response:', { 
      hasAccessToken: !!tokenData.access_token,
      hasRefreshToken: !!tokenData.refresh_token,
      expiresIn: tokenData.expires_in,
      tokenType: tokenData.token_type,
      scope: tokenData.scope,
      error: tokenData.error 
    });

    if (!tokenData.access_token) {
      throw new Error(`Token exchange failed: ${JSON.stringify(tokenData)}`);
    }

    // Get user profile information
    const profileResponse = await fetch(`https://www.googleapis.com/oauth2/v2/userinfo?access_token=${tokenData.access_token}`);
    
    if (!profileResponse.ok) {
      throw new Error(`Profile fetch failed: ${profileResponse.status} ${profileResponse.statusText}`);
    }

    const profileData = await profileResponse.json();
    console.log('Profile retrieved:', { 
      id: profileData.id, 
      name: profileData.name,
      email: profileData.email 
    });

    // Get YouTube channel information
    let channelData = { items: [] };
    try {
      const channelResponse = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=snippet,contentDetails,statistics,brandingSettings&mine=true`, {
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
        },
      });
      
      if (channelResponse.ok) {
        channelData = await channelResponse.json();
        console.log(`Found ${channelData.items?.length || 0} YouTube channels`);
      } else {
        console.warn('Could not fetch YouTube channels:', channelResponse.status);
      }
    } catch (channelError) {
      console.warn('Channel fetch error:', channelError.message);
    }

    const channel = channelData.items?.[0];

    // Save connection to database
    const connectionData = {
      platform: 'youtube',
      user_id: profileData.id,
      name: profileData.name,
      email: profileData.email,
      profile_picture: profileData.picture,
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_at: tokenData.expires_in ? new Date(Date.now() + (tokenData.expires_in * 1000)) : null,
      scopes: tokenData.scope ? tokenData.scope.split(' ') : [],
      channel_id: channel?.id,
      channel_title: channel?.snippet?.title,
      channel_description: channel?.snippet?.description,
      channel_thumbnail: channel?.snippet?.thumbnails?.default?.url,
      channel_subscriber_count: channel?.statistics?.subscriberCount,
      channel_video_count: channel?.statistics?.videoCount,
      channel_view_count: channel?.statistics?.viewCount,
      connected_at: new Date(),
      is_active: true,
    };

    await saveSocialConnection(connectionData);

    // Clear the cookies
    res.setHeader('Set-Cookie', [
      'youtube_oauth_state=; HttpOnly; Secure; SameSite=Strict; Max-Age=0',
      'youtube_code_verifier=; HttpOnly; Secure; SameSite=Strict; Max-Age=0'
    ]);

    console.log('YouTube connection saved successfully');
    res.redirect('/?connected=youtube&success=true');

  } catch (error) {
    console.error('YouTube OAuth callback error:', error);
    res.redirect(`/?error=youtube_connection_failed&details=${encodeURIComponent(error.message)}`);
  }
}

// Database save function
async function saveSocialConnection(connectionData) {
  const fs = require('fs');
  const path = require('path');
  const crypto = require('crypto');
  
  try {
    // Encrypt sensitive data
    const encryptionKey = process.env.DATABASE_ENCRYPTION_KEY;
    if (!encryptionKey) {
      throw new Error('DATABASE_ENCRYPTION_KEY not set');
    }

    const algorithm = 'aes-256-gcm';
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(algorithm, encryptionKey);
    
    let encrypted = cipher.update(connectionData.access_token, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    let encryptedRefresh = null;
    if (connectionData.refresh_token) {
      const refreshCipher = crypto.createCipher(algorithm, encryptionKey);
      encryptedRefresh = refreshCipher.update(connectionData.refresh_token, 'utf8', 'hex');
      encryptedRefresh += refreshCipher.final('hex');
    }
    
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    const filePath = path.join(dataDir, 'social_accounts.json');
    let accounts = [];
    
    if (fs.existsSync(filePath)) {
      const fileData = fs.readFileSync(filePath, 'utf8');
      accounts = JSON.parse(fileData);
    }
    
    // Remove existing account for this platform and user
    accounts = accounts.filter(acc => !(acc.platform === connectionData.platform && acc.user_id === connectionData.user_id));
    
    // Add new account with encrypted tokens
    accounts.push({
      ...connectionData,
      access_token: encrypted, // Store encrypted
      refresh_token: encryptedRefresh, // Store encrypted
      id: Date.now(),
      created_at: new Date(),
      updated_at: new Date()
    });
    
    fs.writeFileSync(filePath, JSON.stringify(accounts, null, 2));
    console.log('YouTube account saved successfully to file storage');
  } catch (error) {
    console.error('Error saving to database:', error);
    throw error;
  }
}
