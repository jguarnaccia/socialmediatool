// Instagram Post Publishing API - v1.8.0
// Handles creating and publishing posts to Instagram Business accounts

import { getSocialAccounts } from '../../../lib/database.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId, accountId, content, imageUrl, scheduledFor } = req.body;

    // Validate required fields
    if (!userId || !accountId || !content) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['userId', 'accountId', 'content']
      });
    }

    // Get user's connected social accounts
    const accounts = await getSocialAccounts(userId);
    const instagramAccount = accounts.find(acc => 
      acc.id === accountId && acc.platform === 'instagram'
    );

    if (!instagramAccount) {
      return res.status(404).json({ 
        error: 'Instagram account not found',
        message: 'Please connect an Instagram Business account first'
      });
    }

    // Check if this is immediate posting or scheduled
    const isScheduled = scheduledFor && new Date(scheduledFor) > new Date();
    
    if (isScheduled) {
      // Schedule post for later
      return await scheduleInstagramPost(userId, instagramAccount, content, imageUrl, scheduledFor, res);
    } else {
      // Publish immediately
      return await publishInstagramPost(instagramAccount, content, imageUrl, res);
    }

  } catch (error) {
    console.error('❌ Instagram post API error:', error);
    return res.status(500).json({ 
      error: 'Failed to process Instagram post',
      details: error.message 
    });
  }
}

// Publish post immediately to Instagram Business
async function publishInstagramPost(account, content, imageUrl, res) {
  try {
    const accessToken = account.accessToken;
    const instagramBusinessId = account.accountId;

    console.log(`🚀 Publishing to Instagram Business: @${account.username}`);
    console.log(`📝 Content: ${content.substring(0, 50)}...`);
    console.log(`🖼️ Image: ${imageUrl ? 'Yes' : 'Text only'}`);

    let mediaId;

    if (imageUrl) {
      // Step 1: Create media object (image post)
      const mediaResponse = await fetch(
        `https://graph.facebook.com/v23.0/${instagramBusinessId}/media`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image_url: imageUrl,
            caption: content,
            access_token: accessToken
          })
        }
      );

      if (!mediaResponse.ok) {
        const errorData = await mediaResponse.json();
        throw new Error(`Media creation failed: ${errorData.error?.message || 'Unknown error'}`);
      }

      const mediaData = await mediaResponse.json();
      mediaId = mediaData.id;

    } else {
      // Text-only posts are not supported on Instagram Business
      return res.status(400).json({
        error: 'Instagram Business requires an image',
        message: 'Instagram posts must include an image. Text-only posts are not supported.',
        suggestion: 'Add an image URL to your post content'
      });
    }

    // Step 2: Publish the media
    const publishResponse = await fetch(
      `https://graph.facebook.com/v23.0/${instagramBusinessId}/media_publish`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creation_id: mediaId,
          access_token: accessToken
        })
      }
    );

    if (!publishResponse.ok) {
      const errorData = await publishResponse.json();
      throw new Error(`Post publication failed: ${errorData.error?.message || 'Unknown error'}`);
    }

    const publishData = await publishResponse.json();

    console.log(`✅ Instagram post published successfully!`);
    console.log(`📱 Post ID: ${publishData.id}`);
    console.log(`👤 Account: @${account.username}`);

    // Save to posted content database
    const postedContent = {
      id: `ig_${publishData.id}`,
      userId: account.userId,
      platform: 'instagram',
      accountId: account.id,
      accountUsername: account.username,
      content,
      imageUrl,
      platformPostId: publishData.id,
      publishedAt: new Date().toISOString(),
      status: 'published',
      engagement: {
        likes: 0,
        comments: 0,
        shares: 0
      },
      metadata: {
        mediaType: 'image',
        publishMethod: 'immediate'
      }
    };

    // Save to posted content database
    await savePostedContent(postedContent);

    return res.json({
      success: true,
      platform: 'instagram',
      postId: publishData.id,
      accountUsername: account.username,
      content: content.substring(0, 100) + (content.length > 100 ? '...' : ''),
      publishedAt: postedContent.publishedAt,
      postUrl: `https://www.instagram.com/p/${publishData.id}/`,
      message: 'Instagram post published successfully!'
    });

  } catch (error) {
    console.error('❌ Instagram publish error:', error);
    throw error;
  }
}

// Schedule Instagram post for later
async function scheduleInstagramPost(userId, account, content, imageUrl, scheduledFor, res) {
  try {
    console.log(`⏰ Scheduling Instagram post for: ${scheduledFor}`);
    console.log(`👤 Account: @${account.username}`);
    console.log(`📝 Content: ${content.substring(0, 50)}...`);

    // Create scheduled post object
    const scheduledPost = {
      id: `scheduled_ig_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      userId,
      platform: 'instagram',
      accountId: account.id,
      accountUsername: account.username,
      content,
      imageUrl,
      scheduledFor,
      status: 'scheduled',
      createdAt: new Date().toISOString(),
      metadata: {
        mediaType: imageUrl ? 'image' : 'text',
        scheduleMethod: 'api'
      }
    };

    // Save to scheduled posts database
    await saveScheduledPost(scheduledPost);

    console.log(`✅ Instagram post scheduled successfully!`);
    console.log(`📅 Scheduled for: ${scheduledFor}`);
    console.log(`🆔 Schedule ID: ${scheduledPost.id}`);

    return res.json({
      success: true,
      platform: 'instagram',
      scheduleId: scheduledPost.id,
      accountUsername: account.username,
      content: content.substring(0, 100) + (content.length > 100 ? '...' : ''),
      scheduledFor,
      status: 'scheduled',
      message: 'Instagram post scheduled successfully!'
    });

  } catch (error) {
    console.error('❌ Instagram schedule error:', error);
    throw error;
  }
}

// Helper function to save posted content
async function savePostedContent(content) {
  try {
    const { savePostedContent: dbSavePostedContent } = await import('../../../lib/database.js');
    return await dbSavePostedContent(content);
  } catch (error) {
    console.error('❌ Failed to save posted content:', error);
    // Don't fail the whole request if saving to database fails
    return null;
  }
}

// Helper function to save scheduled post
async function saveScheduledPost(post) {
  try {
    const { saveScheduledPost: dbSaveScheduledPost } = await import('../../../lib/database.js');
    return await dbSaveScheduledPost(post);
  } catch (error) {
    console.error('❌ Failed to save scheduled post:', error);
    throw error;
  }
}
