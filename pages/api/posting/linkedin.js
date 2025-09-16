// pages/api/posting/linkedin.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { accountId, postData } = req.body;
    
    // Get LinkedIn account from database
    const account = await getAccountById('linkedin', accountId);
    if (!account || !account.is_active) {
      return res.status(404).json({ error: 'LinkedIn account not found or inactive' });
    }

    // Validate post data
    const validation = validateLinkedInPost(postData);
    if (!validation.isValid) {
      return res.status(400).json({ error: validation.error });
    }

    // Post to LinkedIn
    const result = await postToLinkedIn(account, postData);
    
    res.status(200).json({
      success: true,
      platform: 'linkedin',
      postId: result.post_id,
      message: 'Post published successfully to LinkedIn'
    });

  } catch (error) {
    console.error('LinkedIn posting error:', error);
    res.status(500).json({ 
      error: 'Failed to post to LinkedIn',
      details: error.message 
    });
  }
}

function validateLinkedInPost(postData) {
  const { type, content, media, authorType, authorId } = postData;

  if (!['text', 'image', 'video', 'article'].includes(type)) {
    return { isValid: false, error: 'Invalid post type. Must be text, image, video, or article' };
  }

  if (!content || content.length > 3000) {
    return { isValid: false, error: 'Content is required and must be under 3000 characters' };
  }

  if (!['person', 'organization'].includes(authorType)) {
    return { isValid: false, error: 'Author type must be person or organization' };
  }

  if (!authorId) {
    return { isValid: false, error: 'Author ID is required' };
  }

  if ((type === 'image' || type === 'video') && (!media || !media.length)) {
    return { isValid: false, error: `${type} posts require media attachments` };
  }

  if (type === 'article' && (!postData.articleUrl)) {
    return { isValid: false, error: 'Article posts require an article URL' };
  }

  return { isValid: true };
}

async function postToLinkedIn(account, postData) {
  const { type, content, media, authorType, authorId, articleUrl } = postData;
  
  const apiVersion = '202401'; // Use latest API version
  const authorUrn = `urn:li:${authorType}:${authorId}`;

  try {
    if (type === 'text') {
      return await postTextToLinkedIn(authorUrn, content, account.access_token, apiVersion);
    } else if (type === 'image') {
      return await postImageToLinkedIn(authorUrn, content, media, account.access_token, apiVersion);
    } else if (type === 'video') {
      return await postVideoToLinkedIn(authorUrn, content, media[0], account.access_token, apiVersion);
    } else if (type === 'article') {
      return await postArticleToLinkedIn(authorUrn, content, articleUrl, account.access_token, apiVersion);
    }
  } catch (error) {
    throw new Error(`LinkedIn API error: ${error.message}`);
  }
}

async function postTextToLinkedIn(authorUrn, text, accessToken, version) {
  const url = 'https://api.linkedin.com/rest/posts';
  
  const postData = {
    author: authorUrn,
    commentary: text,
    visibility: 'PUBLIC',
    distribution: {
      feedDistribution: 'MAIN_FEED',
      targetEntities: [],
      thirdPartyDistributionChannels: []
    },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'X-Restli-Protocol-Version': '2.0.0',
      'LinkedIn-Version': version,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(postData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to post text to LinkedIn');
  }

  const postId = response.headers.get('x-linkedin-id');
  return { post_id: postId };
}

async function postArticleToLinkedIn(authorUrn, text, articleUrl, accessToken, version) {
  const url = 'https://api.linkedin.com/rest/posts';
  
  const postData = {
    author: authorUrn,
    commentary: text,
    visibility: 'PUBLIC',
    distribution: {
      feedDistribution: 'MAIN_FEED',
      targetEntities: [],
      thirdPartyDistributionChannels: []
    },
    content: {
      article: {
        source: articleUrl,
        title: text.substring(0, 100), // LinkedIn will auto-fetch title from URL
      }
    },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'X-Restli-Protocol-Version': '2.0.0',
      'LinkedIn-Version': version,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(postData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to post article to LinkedIn');
  }

  const postId = response.headers.get('x-linkedin-id');
  return { post_id: postId };
}

// Simplified image posting (you can expand this with actual image upload logic)
async function postImageToLinkedIn(authorUrn, text, mediaFiles, accessToken, version) {
  // For now, we'll post as text with a note about images
  // In a full implementation, you'd upload images to LinkedIn's media service first
  const imageNote = mediaFiles.length > 0 ? `\n\n[📸 ${mediaFiles.length} image${mediaFiles.length > 1 ? 's' : ''} attached]` : '';
  return await postTextToLinkedIn(authorUrn, text + imageNote, accessToken, version);
}

async function postVideoToLinkedIn(authorUrn, text, videoFile, accessToken, version) {
  // For now, we'll post as text with a note about video
  // In a full implementation, you'd upload video to LinkedIn's media service first
  const videoNote = '\n\n[🎥 Video attached]';
  return await postTextToLinkedIn(authorUrn, text + videoNote, accessToken, version);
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