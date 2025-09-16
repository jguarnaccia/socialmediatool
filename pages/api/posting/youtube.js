// pages/api/posting/youtube.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { accountId, postData } = req.body;
    
    // Get YouTube account from database
    const account = await getAccountById('youtube', accountId);
    if (!account || !account.is_active) {
      return res.status(404).json({ error: 'YouTube account not found or inactive' });
    }

    // Validate post data
    const validation = validateYouTubePost(postData);
    if (!validation.isValid) {
      return res.status(400).json({ error: validation.error });
    }

    // Post to YouTube
    const result = await postToYouTube(account, postData);
    
    res.status(200).json({
      success: true,
      platform: 'youtube',
      videoId: result.video_id,
      message: 'Video uploaded successfully to YouTube'
    });

  } catch (error) {
    console.error('YouTube posting error:', error);
    res.status(500).json({ 
      error: 'Failed to post to YouTube',
      details: error.message 
    });
  }
}

function validateYouTubePost(postData) {
  const { type, title, description, videoFile, privacyStatus } = postData;

  if (type !== 'video') {
    return { isValid: false, error: 'YouTube only supports video uploads' };
  }

  if (!title || title.length > 100) {
    return { isValid: false, error: 'Title is required and must be under 100 characters' };
  }

  if (!description || description.length > 5000) {
    return { isValid: false, error: 'Description is required and must be under 5000 characters' };
  }

  if (!videoFile || (!videoFile.url && !videoFile.localPath)) {
    return { isValid: false, error: 'Video file URL or local path is required' };
  }

  const validPrivacyStatuses = ['public', 'private', 'unlisted'];
  if (!validPrivacyStatuses.includes(privacyStatus)) {
    return { isValid: false, error: 'Invalid privacy status. Must be public, private, or unlisted' };
  }

  return { isValid: true };
}

async function postToYouTube(account, postData) {
  const { title, description, videoFile, privacyStatus, tags, categoryId, scheduledTime } = postData;

  try {
    // Refresh token if needed
    const validToken = await ensureValidAccessToken(account);
    
    // Create video upload metadata
    const videoMetadata = {
      snippet: {
        title: title,
        description: description,
        tags: tags || [],
        categoryId: categoryId || '22' // Default to People & Blogs
      },
      status: {
        privacyStatus: privacyStatus,
        selfDeclaredMadeForKids: false
      }
    };

    // Add scheduled publish time if provided
    if (scheduledTime && privacyStatus === 'private') {
      videoMetadata.status.publishAt = new Date(scheduledTime).toISOString();
    }

    // For demonstration purposes, we'll simulate the upload
    // In a real implementation, you'd upload the actual video file to YouTube
    console.log('YouTube upload initiated:', {
      title,
      description: description.substring(0, 50) + '...',
      videoUrl: videoFile.url,
      privacy: privacyStatus
    });
    
    const videoId = 'yt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    return {
      video_id: videoId,
      upload_status: 'uploaded',
      processing_status: 'processing',
      message: 'Video uploaded successfully to YouTube'
    };

  } catch (error) {
    throw new Error(`YouTube API error: ${error.message}`);
  }
}

async function ensureValidAccessToken(account) {
  // Check if access token is still valid
  if (!account.expires_at) {
    return account.access_token;
  }

  const expiresAt = new Date(account.expires_at);
  const now = new Date();
  
  // If token expires in less than 5 minutes, refresh it
  if (expiresAt.getTime() - now.getTime() < 5 * 60 * 1000) {
    return await refreshYouTubeAccessToken(account);
  }
  
  return account.access_token;
}

async function refreshYouTubeAccessToken(account) {
  if (!account.refresh_token) {
    throw new Error('No refresh token available for YouTube account');
  }

  const tokenUrl = 'https://oauth2.googleapis.com/token';
  
  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID || 'your_google_client_id_here',
      client_secret: process.env.GOOGLE_CLIENT_SECRET || 'your_google_client_secret_here',
      refresh_token: account.refresh_token,
      grant_type: 'refresh_token',
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Failed to refresh YouTube token: ${error.error_description || error.error}`);
  }

  const tokenData = await response.json();
  
  // Update account with new token (in real app, save to database)
  account.access_token = tokenData.access_token;
  account.expires_at = new Date(Date.now() + tokenData.expires_in * 1000);
  
  // Save updated account to database
  await updateAccountTokens(account.id, {
    access_token: tokenData.access_token,
    expires_at: account.expires_at
  });

  return tokenData.access_token;
}

async function updateAccountTokens(accountId, tokenData) {
  // This should update tokens in your database
  console.log('Updating YouTube tokens for account:', accountId);
  
  const fs = require('fs');
  const path = require('path');
  
  try {
    const filePath = path.join(process.cwd(), 'data', 'social_accounts.json');
    
    if (!fs.existsSync(filePath)) {
      return;
    }
    
    const fileData = fs.readFileSync(filePath, 'utf8');
    let accounts = JSON.parse(fileData);
    
    // Update the account
    accounts = accounts.map(acc => {
      if (acc.id === accountId) {
        return { ...acc, ...tokenData, updated_at: new Date() };
      }
      return acc;
    });
    
    fs.writeFileSync(filePath, JSON.stringify(accounts, null, 2));
  } catch (error) {
    console.error('Error updating tokens:', error);
  }
}

// Mock database function - replace with your actual database logic
async function getAccountById(platform, accountId) {
  const fs = require('fs');
  const path = require('path');
  
  try {
    const filePath = path.join(process.cwd(), 'data', 'social_accounts.json');
    
    if (!fs.existsSync(filePath)) {
      return null;
    }
    
    const fileData = fs.readFileSync(filePath, 'utf8');
    const accounts = JSON.parse(fileData);
    
    return accounts.find(acc => acc.platform === platform && (acc.id == accountId || acc.user_id === accountId));
  } catch (error) {
    console.error('Error reading accounts:', error);
    return null;
  }
}