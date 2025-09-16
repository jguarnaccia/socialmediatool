// pages/api/posting/facebook.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { accountId, postData } = req.body;
    
    // Get Facebook account from database
    const account = await getAccountById('facebook', accountId);
    if (!account || !account.is_active) {
      return res.status(404).json({ error: 'Facebook account not found or inactive' });
    }

    // Validate post data
    const validation = validateFacebookPost(postData);
    if (!validation.isValid) {
      return res.status(400).json({ error: validation.error });
    }

    // Post to Facebook
    const result = await postToFacebook(account, postData);
    
    res.status(200).json({
      success: true,
      platform: 'facebook',
      postId: result.post_id,
      message: 'Post published successfully to Facebook'
    });

  } catch (error) {
    console.error('Facebook posting error:', error);
    res.status(500).json({ 
      error: 'Failed to post to Facebook',
      details: error.message 
    });
  }
}

function validateFacebookPost(postData) {
  const { type, content, media, pageId } = postData;

  if (!['text', 'photo', 'video', 'link'].includes(type)) {
    return { isValid: false, error: 'Invalid post type. Must be text, photo, video, or link' };
  }

  if (!content || content.length > 63206) {
    return { isValid: false, error: 'Content is required and must be under 63,206 characters' };
  }

  if (type === 'photo' && (!media || !media.length)) {
    return { isValid: false, error: 'Photo posts require media attachments' };
  }

  if (type === 'video' && (!media || media.length !== 1)) {
    return { isValid: false, error: 'Video posts require exactly one video file' };
  }

  if (!pageId) {
    return { isValid: false, error: 'Page ID is required for Facebook posting' };
  }

  return { isValid: true };
}

async function postToFacebook(account, postData) {
  const { type, content, media, pageId, scheduledTime } = postData;

  // Get page access token
  const pageData = account.pages?.find(page => page.id === pageId);
  if (!pageData) {
    throw new Error('Page not found or not accessible');
  }

  const pageAccessToken = pageData.access_token;
  const graphApiVersion = 'v22.0'; // Use latest version

  try {
    if (type === 'text') {
      return await postTextToFacebook(pageId, content, pageAccessToken, graphApiVersion, scheduledTime);
    } else if (type === 'photo') {
      return await postPhotosToFacebook(pageId, content, media, pageAccessToken, graphApiVersion, scheduledTime);
    } else if (type === 'video') {
      return await postVideoToFacebook(pageId, content, media[0], pageAccessToken, graphApiVersion, scheduledTime);
    } else if (type === 'link') {
      return await postLinkToFacebook(pageId, content, postData.link, pageAccessToken, graphApiVersion, scheduledTime);
    }
  } catch (error) {
    throw new Error(`Facebook API error: ${error.message}`);
  }
}

async function postTextToFacebook(pageId, message, accessToken, version, scheduledTime) {
  const url = `https://graph.facebook.com/${version}/${pageId}/feed`;
  
  const postData = {
    message: message,
    access_token: accessToken,
  };

  if (scheduledTime) {
    postData.scheduled_publish_time = Math.floor(new Date(scheduledTime).getTime() / 1000);
    postData.published = false;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(postData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to post text to Facebook');
  }

  const result = await response.json();
  return { post_id: result.id };
}

async function postPhotosToFacebook(pageId, message, mediaFiles, accessToken, version, scheduledTime) {
  const url = `https://graph.facebook.com/${version}/${pageId}/feed`;
  
  // For multiple photos, we need to upload them first as unpublished
  const mediaIds = [];
  
  for (const mediaFile of mediaFiles) {
    const photoUploadUrl = `https://graph.facebook.com/${version}/${pageId}/photos`;
    
    const uploadResponse = await fetch(photoUploadUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        url: mediaFile.url, // Assuming media is hosted publicly
        published: false,
        access_token: accessToken,
      }),
    });

    if (!uploadResponse.ok) {
      throw new Error('Failed to upload photo to Facebook');
    }

    const uploadResult = await uploadResponse.json();
    mediaIds.push(uploadResult.id);
  }

  // Now create the post with attached media
  const postData = {
    message: message,
    access_token: accessToken,
  };

  // Attach media
  mediaIds.forEach((mediaId, index) => {
    postData[`attached_media[${index}]`] = `{"media_fbid":"${mediaId}"}`;
  });

  if (scheduledTime) {
    postData.scheduled_publish_time = Math.floor(new Date(scheduledTime).getTime() / 1000);
    postData.published = false;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(postData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to post photos to Facebook');
  }

  const result = await response.json();
  return { post_id: result.id };
}

async function postVideoToFacebook(pageId, description, videoFile, accessToken, version, scheduledTime) {
  const url = `https://graph-video.facebook.com/${version}/${pageId}/videos`;
  
  const postData = {
    description: description,
    file_url: videoFile.url, // Video must be publicly accessible
    access_token: accessToken,
  };

  if (scheduledTime) {
    postData.scheduled_publish_time = Math.floor(new Date(scheduledTime).getTime() / 1000);
    postData.published = false;
  } else {
    postData.published = true;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(postData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to post video to Facebook');
  }

  const result = await response.json();
  return { post_id: result.id };
}

async function postLinkToFacebook(pageId, message, linkUrl, accessToken, version, scheduledTime) {
  const url = `https://graph.facebook.com/${version}/${pageId}/feed`;
  
  const postData = {
    message: message,
    link: linkUrl,
    access_token: accessToken,
  };

  if (scheduledTime) {
    postData.scheduled_publish_time = Math.floor(new Date(scheduledTime).getTime() / 1000);
    postData.published = false;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(postData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to post link to Facebook');
  }

  const result = await response.json();
  return { post_id: result.id };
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