// pages/api/oauth/tiktok.js
// TikTok for Business OAuth Integration

import { saveSocialAccount } from '../../../lib/database.js';
import crypto from 'crypto';

const TIKTOK_CLIENT_ID = process.env.TIKTOK_CLIENT_ID;
const TIKTOK_CLIENT_SECRET = process.env.TIKTOK_CLIENT_SECRET;
const TIKTOK_REDIRECT_URI = process.env.TIKTOK_REDIRECT_URI || 
  `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/oauth/tiktok/callback`;

export default async function handler(req, res) {
  const { method, query } = req;

  if (method === 'GET') {
    return handleAuthRedirect(req, res);
  }

  if (method === 'POST') {
    return handleTokenExchange(req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

async function handleAuthRedirect(req, res) {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    if (!TIKTOK_CLIENT_ID) {
      return res.status(500).json({ 
        error: 'TikTok Client ID not configured',
        setup: 'Please configure TIKTOK_CLIENT_ID in environment variables'
      });
    }

    const state = crypto.randomBytes(16).toString('hex');
    const stateWithUser = Buffer.from(JSON.stringify({ state, userId })).toString('base64');
    
    const scopes = [
      'user.info.basic',
      'video.publish'
    ].join(',');
    
    const authParams = new URLSearchParams({
      client_key: TIKTOK_CLIENT_ID,
      response_type: 'code',
      scope: scopes,
      redirect_uri: TIKTOK_REDIRECT_URI,
      state: stateWithUser
    });
    
    const authUrl = `https://www.tiktok.com/auth/authorize/?${authParams.toString()}`;
    
    console.log(`✅ Generated TikTok auth URL for user: ${userId}`);
    
    return res.json({
      success: true,
      authUrl,
      platform: 'tiktok',
      message: 'Redirect user to this URL to authorize TikTok access',
      requirements: [
        'User must have a TikTok for Business account',
        'Account must be approved for API access',
        'Video publishing permissions required'
      ]
    });
    
  } catch (error) {
    console.error('❌ TikTok auth redirect error:', error);
    return res.status(500).json({ 
      error: 'Failed to generate authorization URL',
      details: error.message 
    });
  }
}

async function handleTokenExchange(req, res) {
  try {
    const { code, state, error, error_description } = req.body;
    
    if (error) {
      console.error('❌ TikTok OAuth error:', error, error_description);
      return res.status(400).json({ 
        error: 'OAuth authorization failed',
        details: error_description || error 
      });
    }
    
    if (!code || !state) {
      return res.status(400).json({ error: 'Missing authorization code or state' });
    }
    
    let userId;
    try {
      const decodedState = JSON.parse(Buffer.from(state, 'base64').toString());
      userId = decodedState.userId;
    } catch (e) {
      return res.status(400).json({ error: 'Invalid state parameter' });
    }
    
    console.log(`🔄 Exchanging TikTok auth code for user: ${userId}`);
    
    // Exchange authorization code for access token
    const tokenResponse = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cache-Control': 'no-cache'
      },
      body: new URLSearchParams({
        client_key: TIKTOK_CLIENT_ID,
        client_secret: TIKTOK_CLIENT_SECRET,
        code: code,
        grant_type: 'authorization_code',
        redirect_uri: TIKTOK_REDIRECT_URI
      })
    });
    
    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('❌ TikTok token exchange failed:', errorText);
      return res.status(400).json({ 
        error: 'Token exchange failed',
        details: errorText,
        status: tokenResponse.status
      });
    }
    
    const tokenData = await tokenResponse.json();
    
    if (tokenData.error) {
      console.error('❌ TikTok token error:', tokenData);
      return res.status(400).json({ 
        error: 'Token exchange error',
        details: tokenData.error.message || tokenData.error 
      });
    }
    
    // Get user profile information
    const userResponse = await fetch('https://open.tiktokapis.com/v2/user/info/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fields: [
          'open_id',
          'union_id', 
          'avatar_url',
          'display_name',
          'username',
          'follower_count',
          'video_count'
        ]
      })
    });
    
    const userData = await userResponse.json();
    
    if (userData.error) {
      console.error('❌ TikTok user info error:', userData.error);
      return res.status(400).json({ 
        error: 'User profile error',
        details: userData.error.message || userData.error 
      });
    }
    
    // Calculate token expiration
    const now = new Date();
    const tokenExpiresAt = new Date(now.getTime() + (tokenData.expires_in * 1000));
    const refreshTokenExpiresAt = new Date(now.getTime() + (tokenData.refresh_expires_in * 1000));
    
    // Save account to database
    const accountData = {
      username: userData.data?.username || userData.data?.display_name || 'tiktok_user',
      accountId: userData.data?.open_id,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      tokenExpiresAt: tokenExpiresAt.toISOString(),
      refreshTokenExpiresAt: refreshTokenExpiresAt.toISOString(),
      scopes: tokenData.scope?.split(',') || ['user.info.basic', 'video.publish'],
      metadata: {
        displayName: userData.data?.display_name,
        avatarUrl: userData.data?.avatar_url,
        followerCount: userData.data?.follower_count,
        videoCount: userData.data?.video_count,
        unionId: userData.data?.union_id,
        accountType: 'business',
        platform: 'tiktok'
      }
    };
    
    const savedAccount = await saveSocialAccount(userId, 'tiktok', accountData);
    
    console.log(`✅ Successfully connected TikTok account for user: ${userId}`);
    
    return res.json({
      success: true,
      platform: 'tiktok',
      username: userData.data?.username,
      displayName: userData.data?.display_name,
      accountId: savedAccount.id,
      followerCount: userData.data?.follower_count,
      videoCount: userData.data?.video_count,
      expiresAt: tokenExpiresAt.toISOString(),
      message: 'TikTok account successfully connected!'
    });
    
  } catch (error) {
    console.error('❌ TikTok token exchange error:', error);
    return res.status(500).json({ 
      error: 'Failed to complete TikTok authorization',
      details: error.message 
    });
  }
}