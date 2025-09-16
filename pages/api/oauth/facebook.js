// pages/api/oauth/facebook.js
import { randomBytes } from 'crypto';

export default function handler(req, res) {
  if (req.method === 'GET') {
    const { code, state } = req.query;

    if (code && state) {
      // Step 2: Handle callback and exchange code for access token
      return handleFacebookCallback(req, res, code, state);
    } else {
      // Step 1: Redirect to Facebook OAuth
      return initiateFacebookOAuth(req, res);
    }
  }

  res.status(405).json({ error: 'Method not allowed' });
}

async function initiateFacebookOAuth(req, res) {
  try {
    // Generate secure state parameter
    const state = randomBytes(32).toString('hex');
    
    // Store state in session/cookie for CSRF protection
    res.setHeader('Set-Cookie', `facebook_oauth_state=${state}; HttpOnly; Secure; SameSite=Strict; Max-Age=600`);

    const facebookClientId = process.env.FACEBOOK_APP_ID;
    const redirectUri = `${process.env.NEXTAUTH_URL}/api/oauth/facebook`;
    
    // Facebook OAuth scopes for posting to pages
    const scopes = [
      'pages_manage_posts',
      'pages_read_engagement', 
      'pages_show_list',
      'business_management',
      'instagram_basic',
      'instagram_content_publish'
    ].join(',');

    const authUrl = new URL('https://www.facebook.com/v22.0/dialog/oauth');
    authUrl.searchParams.set('client_id', facebookClientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('scope', scopes);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('state', state);

    res.redirect(authUrl.toString());
  } catch (error) {
    console.error('Facebook OAuth initiation error:', error);
    res.status(500).json({ error: 'Failed to initiate Facebook OAuth' });
  }
}

async function handleFacebookCallback(req, res, code, state) {
  try {
    // Verify state parameter for CSRF protection
    const cookies = req.headers.cookie;
    const storedState = cookies?.split(';')
      .find(cookie => cookie.trim().startsWith('facebook_oauth_state='))
      ?.split('=')[1];

    if (!storedState || storedState !== state) {
      return res.status(400).json({ error: 'Invalid state parameter' });
    }

    // Exchange authorization code for access token
    const tokenResponse = await fetch('https://graph.facebook.com/v22.0/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: process.env.FACEBOOK_APP_ID,
        client_secret: process.env.FACEBOOK_APP_SECRET,
        code: code,
        redirect_uri: `${process.env.NEXTAUTH_URL}/api/oauth/facebook`,
      }),
    });

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.json();
      throw new Error(`Token exchange failed: ${errorData.error?.message || 'Unknown error'}`);
    }

    const tokenData = await tokenResponse.json();
    const { access_token, expires_in } = tokenData;

    // Get user profile information
    const profileResponse = await fetch(`https://graph.facebook.com/v22.0/me?fields=id,name,email&access_token=${access_token}`);
    const profileData = await profileResponse.json();

    // Get user's pages (required for posting to Facebook pages)
    const pagesResponse = await fetch(`https://graph.facebook.com/v22.0/me/accounts?access_token=${access_token}`);
    const pagesData = await pagesResponse.json();

    // Store the account information in your database
    const accountData = {
      platform: 'facebook',
      user_id: profileData.id,
      name: profileData.name,
      email: profileData.email,
      access_token: access_token,
      expires_at: expires_in ? new Date(Date.now() + expires_in * 1000) : null,
      pages: pagesData.data || [], // Store available pages for posting
      connected_at: new Date(),
      is_active: true,
    };

    // Save to database (replace with your database logic)
    await saveToDatabase(accountData);

    // Clear the state cookie
    res.setHeader('Set-Cookie', 'facebook_oauth_state=; HttpOnly; Secure; SameSite=Strict; Max-Age=0');

    // Redirect to success page
    res.redirect(`${process.env.NEXTAUTH_URL}/dashboard?connected=facebook&success=true`);

  } catch (error) {
    console.error('Facebook OAuth callback error:', error);
    res.redirect(`${process.env.NEXTAUTH_URL}/dashboard?connected=facebook&error=${encodeURIComponent(error.message)}`);
  }
}

async function saveToDatabase(accountData) {
  // Implement your database save logic here
  // This should match your existing social accounts storage pattern
  console.log('Saving Facebook account:', accountData);
  
  // For now, we'll save to a simple file-based storage
  // You can replace this with your actual database implementation
  const fs = require('fs');
  const path = require('path');
  
  try {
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
    accounts = accounts.filter(acc => !(acc.platform === accountData.platform && acc.user_id === accountData.user_id));
    
    // Add new account
    accounts.push({
      ...accountData,
      id: Date.now(),
      created_at: new Date(),
      updated_at: new Date()
    });
    
    fs.writeFileSync(filePath, JSON.stringify(accounts, null, 2));
    console.log('Facebook account saved successfully');
  } catch (error) {
    console.error('Error saving to database:', error);
  }
}