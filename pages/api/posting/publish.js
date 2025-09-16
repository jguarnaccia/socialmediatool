// pages/api/posting/publish.js
// Unified Multi-Platform Posting API

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { platforms, postData, scheduleTime } = req.body;

    // Validate request data
    const validation = validatePublishRequest(platforms, postData);
    if (!validation.isValid) {
      return res.status(400).json({ error: validation.error });
    }

    // Process posts for each platform
    const results = await publishToMultiplePlatforms(platforms, postData, scheduleTime);
    
    res.status(200).json({
      success: true,
      results: results,
      totalPlatforms: platforms.length,
      successfulPosts: results.filter(r => r.success).length,
      failedPosts: results.filter(r => !r.success).length,
      message: 'Multi-platform posting completed'
    });

  } catch (error) {
    console.error('Multi-platform posting error:', error);
    res.status(500).json({ 
      error: 'Failed to publish to platforms',
      details: error.message 
    });
  }
}

function validatePublishRequest(platforms, postData) {
  if (!platforms || !Array.isArray(platforms) || platforms.length === 0) {
    return { isValid: false, error: 'At least one platform must be specified' };
  }

  const validPlatforms = ['instagram', 'facebook', 'linkedin', 'tiktok', 'youtube'];
  const invalidPlatforms = platforms.filter(p => !validPlatforms.includes(p.platform));
  
  if (invalidPlatforms.length > 0) {
    return { isValid: false, error: `Invalid platforms: ${invalidPlatforms.map(p => p.platform).join(', ')}` };
  }

  if (!postData || typeof postData !== 'object') {
    return { isValid: false, error: 'Post data is required' };
  }

  // Validate platform-specific requirements
  for (const platformConfig of platforms) {
    const validation = validatePlatformSpecificData(platformConfig.platform, postData, platformConfig);
    if (!validation.isValid) {
      return { isValid: false, error: `${platformConfig.platform}: ${validation.error}` };
    }
  }

  return { isValid: true };
}

function validatePlatformSpecificData(platform, postData, platformConfig) {
  const { content, media, title } = postData;

  switch (platform) {
    case 'instagram':
      if (!media || media.length === 0) {
        return { isValid: false, error: 'Instagram requires media (photos/videos)' };
      }
      if (content && content.length > 2200) {
        return { isValid: false, error: 'Instagram caption must be under 2200 characters' };
      }
      break;

    case 'facebook':
      if (!content && (!media || media.length === 0)) {
        return { isValid: false, error: 'Facebook requires either content or media' };
      }
      if (content && content.length > 63206) {
        return { isValid: false, error: 'Facebook content must be under 63,206 characters' };
      }
      if (!platformConfig.pageId) {
        return { isValid: false, error: 'Facebook requires a page ID' };
      }
      break;

    case 'linkedin':
      if (!content || content.length > 3000) {
        return { isValid: false, error: 'LinkedIn requires content under 3000 characters' };
      }
      if (!platformConfig.authorType || !platformConfig.authorId) {
        return { isValid: false, error: 'LinkedIn requires author type and ID' };
      }
      break;

    case 'tiktok':
      if (!media || media.length === 0) {
        return { isValid: false, error: 'TikTok requires video media' };
      }
      if (!title || title.length > 2200) {
        return { isValid: false, error: 'TikTok requires title under 2200 characters' };
      }
      break;

    case 'youtube':
      if (!media || media.length === 0) {
        return { isValid: false, error: 'YouTube requires video media' };
      }
      if (!title || title.length > 100) {
        return { isValid: false, error: 'YouTube requires title under 100 characters' };
      }
      if (!content || content.length > 5000) {
        return { isValid: false, error: 'YouTube requires description under 5000 characters' };
      }
      break;

    default:
      return { isValid: false, error: `Unsupported platform: ${platform}` };
  }

  return { isValid: true };
}

async function publishToMultiplePlatforms(platforms, postData, scheduleTime) {
  const results = [];
  
  // Process each platform in parallel for faster execution
  const publishPromises = platforms.map(async (platformConfig) => {
    try {
      const result = await publishToPlatform(platformConfig, postData, scheduleTime);
      return {
        platform: platformConfig.platform,
        accountId: platformConfig.accountId,
        success: true,
        postId: result.postId || result.videoId || result.publishId,
        message: result.message,
        publishedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Error posting to ${platformConfig.platform}:`, error);
      return {
        platform: platformConfig.platform,
        accountId: platformConfig.accountId,
        success: false,
        error: error.message,
        failedAt: new Date().toISOString()
      };
    }
  });

  return await Promise.all(publishPromises);
}

async function publishToPlatform(platformConfig, postData, scheduleTime) {
  const { platform, accountId } = platformConfig;
  
  // Adapt post data for each platform
  const adaptedPostData = adaptPostDataForPlatform(platform, postData, platformConfig);
  
  // Add schedule time if provided
  if (scheduleTime) {
    adaptedPostData.scheduledTime = scheduleTime;
  }

  // Call platform-specific posting API
  const apiEndpoint = `/api/posting/${platform}`;
  
  const response = await fetch(`${process.env.NEXTAUTH_URL}${apiEndpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      accountId: accountId,
      postData: adaptedPostData
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `Failed to post to ${platform}`);
  }

  return await response.json();
}

function adaptPostDataForPlatform(platform, postData, platformConfig) {
  const { content, media, title } = postData;
  
  switch (platform) {
    case 'instagram':
      return {
        type: determineInstagramPostType(media),
        caption: content || '',
        media: media || [],
        location: platformConfig.location
      };

    case 'facebook':
      return {
        type: determineFacebookPostType(content, media),
        content: content || '',
        media: media || [],
        pageId: platformConfig.pageId,
        link: postData.link
      };

    case 'linkedin':
      return {
        type: determineLinkedInPostType(media, postData.articleUrl),
        content: content || '',
        media: media || [],
        authorType: platformConfig.authorType,
        authorId: platformConfig.authorId,
        articleUrl: postData.articleUrl
      };

    case 'tiktok':
      return {
        type: 'video',
        title: title || content || '',
        videoFile: media?.[0],
        privacyLevel: platformConfig.privacyLevel || 'PUBLIC_TO_EVERYONE',
        postMode: platformConfig.postMode || 'DIRECT_POST',
        disableDuet: platformConfig.disableDuet || false,
        disableComment: platformConfig.disableComment || false,
        disableStitch: platformConfig.disableStitch || false
      };

    case 'youtube':
      return {
        type: 'video',
        title: title || '',
        description: content || '',
        videoFile: media?.[0],
        privacyStatus: platformConfig.privacyStatus || 'public',
        tags: postData.tags || [],
        categoryId: platformConfig.categoryId || '22'
      };

    default:
      return postData;
  }
}

function determineInstagramPostType(media) {
  if (!media || media.length === 0) return 'photo';
  if (media.length > 1) return 'carousel';
  if (media[0].type === 'video') {
    // Determine if it's a reel based on duration or aspect ratio
    if (media[0].duration && media[0].duration <= 90) return 'reel';
    return 'video';
  }
  return 'photo';
}

function determineFacebookPostType(content, media) {
  if (!media || media.length === 0) return 'text';
  if (media[0].type === 'video') return 'video';
  return 'photo';
}

function determineLinkedInPostType(media, articleUrl) {
  if (articleUrl) return 'article';
  if (!media || media.length === 0) return 'text';
  if (media[0].type === 'video') return 'video';
  return 'image';
}