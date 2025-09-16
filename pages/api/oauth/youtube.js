// pages/api/oauth/youtube.js
import { randomBytes, createHash } from 'crypto';

// Generate code verifier and challenge for PKCE
function generatePKCE() {
  const codeVerifier = randomBytes(32).toString('base64url');
  const codeChallenge = createHash('sha256').update(codeVerifier).digest('base64url');
  return { codeVerifier, codeChallenge };
}

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Always initiate OAuth flow - callback is handled separately
  return initiateYouTubeOAuth(req, res);
}

async function initiateYouTubeOAuth(req, res) {
  try {
    // Generate secure state parameter and PKCE parameters
    const state = randomBytes(32).toString('hex');
    const { codeVerifier, codeChallenge } = generatePKCE();
    
    // Store state and code verifier in session/cookie for CSRF protection and PKCE
    res.setHeader('Set-Cookie', [
      `youtube_oauth_state=${state}; HttpOnly; Secure; SameSite=Strict; Max-Age=600`,
      `youtube_code_verifier=${codeVerifier}; HttpOnly; Secure; SameSite=Strict; Max-Age=600`
    ]);

    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const redirectUri = `${process.env.NEXT_PUBLIC_BASE_URL}/api/oauth/youtube/callback`;
    
    if (!googleClientId) {
      throw new Error('Google Client ID not configured');
    }
    
    // YouTube OAuth scopes for uploading and managing videos
    const scopes = [
      'https://www.googleapis.com/auth/youtube',
      'https://www.googleapis.com/auth/youtube.upload',
      'https://www.googleapis.com/auth/youtube.readonly',
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email'
    ].join(' ');

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', googleClientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('scope', scopes);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('access_type', 'offline'); // To get refresh token
    authUrl.searchParams.set('prompt', 'consent'); // Force consent to get refresh token
    authUrl.searchParams.set('code_challenge', codeChallenge); // PKCE
    authUrl.searchParams.set('code_challenge_method', 'S256'); // PKCE method

    console.log('YouTube OAuth initiated:', {
      clientId: googleClientId,
      redirectUri,
      scopes,
      state: state.substring(0, 8) + '...'
    });

    res.redirect(authUrl.toString());
  } catch (error) {
    console.error('YouTube OAuth initiation error:', error);
    res.status(500).json({ error: 'Failed to initiate YouTube OAuth', details: error.message });
  }
}
