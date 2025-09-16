// pages/api/posting/instagram.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { accountId, postData } = req.body;
    
    // Get Instagram account from database
    const account = await getAccountById('instagram', accountId);
    if (!account || !account.is_active) {
      return res.status(404).json({ error: 'Instagram account not found or inactive' });
    }

    // Validate post data
    const validation = validateInstagramPost(postData);
    if (!validation.isValid) {
      return res.status(400).json({ error: validation.error });
    }

    // Post to Instagram
    const result = await postToInstagram(account, postData);
    
    res.status(200).json({
      success: true,
      platform: 'instagram',
      postId: result.post_id,
      message: 'Post published successfully to Instagram'
    });

  } catch (error) {
    console.error('Instagram posting error:', error);
    res.status(500).json({ 
      error: 'Failed to post to Instagram',
      details: error.message 
    });
  }
}

function validateInstagramPost(postData) {
  const { type, caption, media } = postData;

  if (!['photo', 'video', 'carousel', 'reel', 'story'].includes(type)) {
    return { isValid: false, error: 'Invalid post type. Must be photo, video, carousel, reel, or story' };
  }

  if (caption && caption.length > 2200) {
    return { isValid: false, error: 'Caption must be under 2200 characters' };
  }

  if (!media || !media.length) {
    return { isValid: false, error: 'Media is required for Instagram posts' };
  }

  if (type === 'carousel' && media.length < 2) {
    return { isValid: false, error: 'Carousel posts require at least 2 media items' };
  }

  if (type === 'carousel' && media.length > 10) {
    return { isValid: false, error: 'Carousel posts support maximum 10 media items' };
  }

  if ((type === 'photo' || type === 'reel') && media.length !== 1) {
    return { isValid: false, error: `${type} posts require exactly one media item` };
  }

  return { isValid: true };
}

async function postToInstagram(account, postData) {
  const { type, caption, media, location } = postData;

  try {
    if (type === 'photo') {
      return await postPhotoToInstagram(account, caption, media[0], location);
    } else if (type === 'video') {
      return await postVideoToInstagram(account, caption, media[0], location);
    } else if (type === 'carousel') {
      return await postCarouselToInstagram(account, caption, media, location);
    } else if (type === 'reel') {
      return await postReelToInstagram(account, caption, media[0]);
    } else if (type === 'story') {
      return await postStoryToInstagram(account, media[0]);
    }
  } catch (error) {
    throw new Error(`Instagram API error: ${error.message}`);
  }
}

async function postPhotoToInstagram(account, caption, mediaFile, location) {
  const instagramBusinessId = account.instagram_business_account_id || account.user_id;
  const accessToken = account.access_token;
  const graphApiVersion = 'v22.0';

  // Step 1: Create media object
  const createMediaUrl = `https://graph.facebook.com/${graphApiVersion}/${instagramBusinessId}/media`;
  
  const mediaParams = {
    image_url: mediaFile.url,
    caption: caption || '',
    access_token: accessToken
  };

  if (location) {
    mediaParams.location_id = location.id;
  }

  const createMediaResponse = await fetch(createMediaUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(mediaParams),
  });

  if (!createMediaResponse.ok) {
    const error = await createMediaResponse.json();
    throw new Error(error.error?.message || 'Failed to create Instagram media object');
  }

  const createMediaResult = await createMediaResponse.json();
  const mediaId = createMediaResult.id;

  // Step 2: Publish media
  const publishUrl = `https://graph.facebook.com/${graphApiVersion}/${instagramBusinessId}/media_publish`;
  
  const publishResponse = await fetch(publishUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      creation_id: mediaId,
      access_token: accessToken,
    }),
  });

  if (!publishResponse.ok) {
    const error = await publishResponse.json();
    throw new Error(error.error?.message || 'Failed to publish Instagram photo');
  }

  const publishResult = await publishResponse.json();
  return { post_id: publishResult.id };
}

async function postVideoToInstagram(account, caption, videoFile, location) {
  const instagramBusinessId = account.instagram_business_account_id || account.user_id;
  const accessToken = account.access_token;
  const graphApiVersion = 'v22.0';

  // Step 1: Create video media object
  const createMediaUrl = `https://graph.facebook.com/${graphApiVersion}/${instagramBusinessId}/media`;
  
  const mediaParams = {
    video_url: videoFile.url,
    media_type: 'VIDEO',
    caption: caption || '',
    access_token: accessToken
  };

  if (location) {
    mediaParams.location_id = location.id;
  }

  if (videoFile.thumbnail_url) {
    mediaParams.thumb_offset = videoFile.thumb_offset || 0;
  }

  const createMediaResponse = await fetch(createMediaUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(mediaParams),
  });

  if (!createMediaResponse.ok) {
    const error = await createMediaResponse.json();
    throw new Error(error.error?.message || 'Failed to create Instagram video media object');
  }

  const createMediaResult = await createMediaResponse.json();
  const mediaId = createMediaResult.id;

  // Step 2: Wait for video processing (poll status)
  await waitForVideoProcessing(instagramBusinessId, mediaId, accessToken, graphApiVersion);

  // Step 3: Publish video
  const publishUrl = `https://graph.facebook.com/${graphApiVersion}/${instagramBusinessId}/media_publish`;
  
  const publishResponse = await fetch(publishUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      creation_id: mediaId,
      access_token: accessToken,
    }),
  });

  if (!publishResponse.ok) {
    const error = await publishResponse.json();
    throw new Error(error.error?.message || 'Failed to publish Instagram video');
  }

  const publishResult = await publishResponse.json();
  return { post_id: publishResult.id };
}

async function waitForVideoProcessing(instagramBusinessId, mediaId, accessToken, apiVersion) {
  const maxAttempts = 30; // Maximum 5 minutes (10 second intervals)
  let attempts = 0;

  while (attempts < maxAttempts) {
    const statusUrl = `https://graph.facebook.com/${apiVersion}/${mediaId}?fields=status_code&access_token=${accessToken}`;
    
    const response = await fetch(statusUrl);
    const result = await response.json();
    
    if (result.status_code === 'FINISHED') {
      return true;
    } else if (result.status_code === 'ERROR') {
      throw new Error('Video processing failed');
    }
    
    // Wait 10 seconds before next check
    await new Promise(resolve => setTimeout(resolve, 10000));
    attempts++;
  }
  
  throw new Error('Video processing timeout');
}

// Mock database function - replace with your actual database logic
async function getAccountById(platform, accountId) {
  // This should fetch from your database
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