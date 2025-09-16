// pages/api/oauth/linkedin.js
import { randomBytes } from 'crypto';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Always initiate OAuth flow
  return initiateLinkedInOAuth(req, res);
}

async function initiateLinkedInOAuth(req, res) {
  try {
    // Generate secure state parameter
    const state = randomBytes(32).toString('hex');
    
    // Store state in session/cookie for CSRF protection
    res.setHeader('Set-Cookie', `linkedin_oauth_state=${state}; HttpOnly; Secure; SameSite=Strict; Max-Age=600`);

    const linkedinClientId = process.env.LINKEDIN_CLIENT_ID;
    const redirectUri = `${process.env.NEXT_PUBLIC_BASE_URL}/api/oauth/linkedin/callback`;
    
    if (!linkedinClientId) {
      throw new Error('LinkedIn Client ID not configured');
    }
    
    // LinkedIn OAuth scopes - OpenID Connect only (approved scopes)
    const scopes = [
      'openid',
      'profile', 
      'email'
    ].join(' ');

    const authUrl = new URL('https://www.linkedin.com/oauth/v2/authorization');
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('client_id', linkedinClientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('scope', scopes);
    authUrl.searchParams.set('state', state);

    console.log('LinkedIn OAuth initiated:', { 
      clientId: linkedinClientId,
      redirectUri, 
      scopes,
      state: state.substring(0, 8) + '...' // Log partial state for debugging
    });

    res.redirect(authUrl.toString());
  } catch (error) {
    console.error('LinkedIn OAuth initiation error:', error);
    res.status(500).json({ error: 'Failed to initiate LinkedIn OAuth', details: error.message });
  }
}
