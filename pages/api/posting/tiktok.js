// pages/api/posting/tiktok.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { accountId, postData } = req.body;
    
    // Get TikTok account from database
    const account = await getAccountById('tiktok', accountId);
    if (!account || !account.is_active) {
      return res.status(404).json({ error: 'TikTok account not found or inactive' });
    }

    // Validate post data
    const validation = validateTikTokPost(postData);
    if (!validation.isValid) {
      return res.status(400).json({ error: validation.error });
    }

    // Post to TikTok
    const result = await postToTikTok(account, postData);
    
    res.status(200).json({
      success: true,
      platform: 'tiktok',
      publishId: result.publish_id,
      status: result.status,
      message: 'Video posted successfully to TikTok'
    });

  } catch (error) {
    console.error('TikTok posting error:', error);
    res.status(500).json({ 
      error: 'Failed to post to TikTok',
      details: error.message 
    });
  }
}

function validateTikTokPost(postData) {
  const { type, title, videoFile, privacyLevel, postMode } = postData;

  if (type !== 'video') {
    return { isValid: false, error: 'TikTok only supports video posts' };
  }

  if (!title || title.length > 2200) {
    return { isValid: false, error: 'Title is required and must be under 2200 characters' };
  }

  if (!videoFile || (!videoFile.url && !videoFile.localPath)) {
    return { isValid: false, error: 'Video file URL or local path is required' };
  }

  const validPrivacyLevels = ['PUBLIC_TO_EVERYONE', 'MUTUAL_FOLLOW_FRIENDS', 'SELF_ONLY'];
  if (!validPrivacyLevels.includes(privacyLevel)) {
    return { isValid: false, error: 'Invalid privacy level' };
  }

  const validPostModes = ['DIRECT_POST', 'UPLOAD_ONLY'];
  if (!validPostModes.includes(postMode)) {
    return { isValid: false, error: 'Invalid post mode. Must be DIRECT_POST or UPLOAD_ONLY' };
  }

  return { isValid: true };
}

async function postToTikTok(account, postData) {
  const { title, videoFile, privacyLevel, postMode, disableDuet, disableComment, disableStitch } = postData;

  try {
    if (postMode === 'DIRECT_POST') {
      return await directPostToTikTok(account, {
        title,
        videoFile,
        privacyLevel,
        disableDuet: disableDuet || false,
        disableComment: disableComment || false,
        disableStitch: disableStitch || false
      });
    } else {
      return await uploadToTikTokInbox(account, videoFile);
    }
  } catch (error) {
    throw new Error(`TikTok API error: ${error.message}`);
  }
}

async function directPostToTikTok(account, postData) {
  const { title, videoFile, privacyLevel, disableDuet, disableComment, disableStitch } = postData;
  
  // Step 1: Initialize video upload
  const initUrl = 'https://open.tiktokapis.com/v2/post/publish/video/init/';
  
  const initPayload = {
    post_info: {
      title: title,
      privacy_level: privacyLevel,
      disable_duet: disableDuet,
      disable_comment: disableComment,
      disable_stitch: disableStitch,
      video_cover_timestamp_ms: 1000 // Default thumbnail timing
    },
    source_info: videoFile.url ? {
      source: 'PULL_FROM_URL',
      video_url: videoFile.url
    } : {
      source: 'FILE_UPLOAD',
      video_size: videoFile.size,
      chunk_size: Math.min(videoFile.size, 10000000), // 10MB chunks
      total_chunk_count: Math.ceil(videoFile.size / 10000000)
    }
  };

  const initResponse = await fetch(initUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify(initPayload),
  });

  if (!initResponse.ok) {
    const error = await initResponse.json();
    throw new Error(error.error?.message || 'Failed to initialize TikTok video upload');
  }

  const initResult = await initResponse.json();
  const { publish_id } = initResult.data;

  // Step 2: Check upload status
  return await checkTikTokUploadStatus(publish_id, account.access_token);
}

async function uploadToTikTokInbox(account, videoFile) {
  // Step 1: Initialize inbox upload
  const initUrl = 'https://open.tiktokapis.com/v2/post/publish/inbox/video/init/';
  
  const initPayload = {
    source_info: videoFile.url ? {
      source: 'PULL_FROM_URL',
      video_url: videoFile.url
    } : {
      source: 'FILE_UPLOAD',
      video_size: videoFile.size,
      chunk_size: Math.min(videoFile.size, 10000000),
      total_chunk_count: Math.ceil(videoFile.size / 10000000)
    }
  };

  const initResponse = await fetch(initUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${account.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(initPayload),
  });

  if (!initResponse.ok) {
    const error = await initResponse.json();
    throw new Error(error.error?.message || 'Failed to initialize TikTok inbox upload');
  }

  const initResult = await initResponse.json();
  const { publish_id } = initResult.data;

  // Step 2: Check upload status
  return await checkTikTokUploadStatus(publish_id, account.access_token);
}

async function checkTikTokUploadStatus(publishId, accessToken) {
  const statusUrl = 'https://open.tiktokapis.com/v2/post/publish/status/fetch/';
  
  const statusPayload = {
    publish_id: publishId
  };

  const response = await fetch(statusUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify(statusPayload),
  });

  if (!response.ok) {
    throw new Error('Failed to check TikTok upload status');
  }

  const result = await response.json();
  return {
    publish_id: publishId,
    status: result.data.status,
    uploaded_bytes: result.data.uploaded_bytes,
    post_id: result.data.publicaly_available_post_id?.[0] || null
  };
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