// pages/api/oauth/linkedin/callback.js
export default async function handler(req, res) {
  const { code, state, error, error_description } = req.query;

  // Handle OAuth errors
  if (error) {
    console.error('LinkedIn OAuth error:', { error, error_description });
    return res.redirect(`/?error=linkedin_auth_failed&details=${encodeURIComponent(error_description || error)}`);
  }

  if (!code) {
    console.error('No authorization code received');
    return res.redirect(`/?error=no_auth_code`);
  }

  try {
    // Verify state parameter for CSRF protection
    const cookies = req.headers.cookie;
    const storedState = cookies?.split(';')
      .find(cookie => cookie.trim().startsWith('linkedin_oauth_state='))
      ?.split('=')[1];

    if (!storedState || storedState !== state) {
      console.error('State parameter mismatch:', { stored: storedState, received: state });
      return res.redirect(`/?error=invalid_state`);
    }

    // Exchange authorization code for access token
    const tokenResponse = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        client_id: process.env.LINKEDIN_CLIENT_ID,
        client_secret: process.env.LINKEDIN_CLIENT_SECRET,
        redirect_uri: `${process.env.NEXT_PUBLIC_BASE_URL}/api/oauth/linkedin/callback`,
      }),
    });

    const tokenData = await tokenResponse.json();
    
    console.log('LinkedIn token response:', { 
      hasAccessToken: !!tokenData.access_token,
      expiresIn: tokenData.expires_in,
      tokenType: tokenData.token_type,
      error: tokenData.error 
    });
    
    if (!tokenData.access_token) {
      throw new Error(`Token exchange failed: ${JSON.stringify(tokenData)}`);
    }

    // Get user profile using OpenID Connect userinfo endpoint
    const profileResponse = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
      },
    });

    if (!profileResponse.ok) {
      throw new Error(`Profile fetch failed: ${profileResponse.status} ${profileResponse.statusText}`);
    }

    const profile = await profileResponse.json();
    
    console.log('Profile retrieved (OpenID Connect):', { 
      sub: profile.sub,
      name: profile.name,
      email: profile.email,
      picture: profile.picture
    });

    // Get organizations/company pages the user can manage
    let organizations = [];
    try {
      const organizationsResponse = await fetch('https://api.linkedin.com/v2/organizationAcls?q=roleAssignee&role=ADMINISTRATOR&projection=(elements*(organization~(id,localizedName,logoV2(original~:playableStreams))))', {
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
          'X-Restli-Protocol-Version': '2.0.0',
        },
      });

      if (organizationsResponse.ok) {
        const orgData = await organizationsResponse.json();
        organizations = orgData.elements || [];
        console.log(`Found ${organizations.length} organizations`);
      } else {
        console.warn('Could not fetch organizations:', organizationsResponse.status);
      }
    } catch (orgError) {
      console.warn('Organization fetch error:', orgError.message);
    }

    // Save connection to database
    const connectionData = {
      platform: 'linkedin',
      user_id: profile.sub,
      name: profile.name,
      email: profile.email,
      profile_picture: profile.picture,
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_at: tokenData.expires_in ? new Date(Date.now() + (tokenData.expires_in * 1000)) : null,
      organizations: organizations,
      connected_at: new Date(),
      is_active: true,
    };

    await saveSocialConnection(connectionData);

    // Clear the state cookie
    res.setHeader('Set-Cookie', 'linkedin_oauth_state=; HttpOnly; Secure; SameSite=Strict; Max-Age=0');

    console.log('LinkedIn connection saved successfully');
    res.redirect('/?connected=linkedin&success=true');

  } catch (error) {
    console.error('LinkedIn OAuth callback error:', error);
    res.redirect(`/?error=linkedin_connection_failed&details=${encodeURIComponent(error.message)}`);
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
    
    // Add new account with encrypted token
    accounts.push({
      ...connectionData,
      access_token: encrypted, // Store encrypted
      id: Date.now(),
      created_at: new Date(),
      updated_at: new Date()
    });
    
    fs.writeFileSync(filePath, JSON.stringify(accounts, null, 2));
    console.log('LinkedIn account saved successfully to file storage');
  } catch (error) {
    console.error('Error saving to database:', error);
    throw error;
  }
}
