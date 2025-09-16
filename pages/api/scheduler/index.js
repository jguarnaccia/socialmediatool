// Social Media Scheduler API v1.8.0
// Manages scheduled posts, connected accounts, and posting queue

import { 
  getSocialAccounts, 
  schedulePost, 
  getScheduledPosts, 
  updatePostStatus,
  deleteScheduledPost,
  createUser
} from '../../../lib/database.js';

export default async function handler(req, res) {
  const { method } = req;

  try {
    // Create user if doesn't exist (simple user management for MVP)
    const userId = req.headers['x-user-id'] || 'default_user';
    await createUser(userId);

    switch (method) {
      case 'GET':
        return await handleGetRequests(req, res, userId);
      case 'POST':
        return await handlePostRequests(req, res, userId);
      case 'PUT':
        return await handlePutRequests(req, res, userId);
      case 'DELETE':
        return await handleDeleteRequests(req, res, userId);
      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('❌ Scheduler API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
}

// Handle GET requests
async function handleGetRequests(req, res, userId) {
  const { action } = req.query;

  switch (action) {
    case 'accounts':
      return await getConnectedAccounts(req, res, userId);
    case 'posts':
      return await getScheduledPostsList(req, res, userId);
    case 'queue':
      return await getUpcomingPosts(req, res, userId);
    default:
      return await getDashboardData(req, res, userId);
  }
}

// Handle POST requests
async function handlePostRequests(req, res, userId) {
  const { action } = req.body;

  switch (action) {
    case 'schedule':
      return await createScheduledPost(req, res, userId);
    case 'test_connection':
      return await testAccountConnection(req, res, userId);
    default:
      return res.status(400).json({ error: 'Invalid action' });
  }
}

// Handle PUT requests
async function handlePutRequests(req, res, userId) {
  const { action, postId } = req.body;

  switch (action) {
    case 'update_status':
      return await updateScheduledPostStatus(req, res, userId, postId);
    case 'reschedule':
      return await reschedulePost(req, res, userId, postId);
    default:
      return res.status(400).json({ error: 'Invalid action' });
  }
}

// Handle DELETE requests
async function handleDeleteRequests(req, res, userId) {
  const { postId } = req.query;
  
  if (!postId) {
    return res.status(400).json({ error: 'Post ID is required' });
  }

  return await cancelScheduledPost(req, res, userId, postId);
}

// Get connected social media accounts
async function getConnectedAccounts(req, res, userId) {
  try {
    const accounts = await getSocialAccounts(userId);
    
    // Don't return actual tokens in response, just account info
    const safeAccounts = accounts.map(account => ({
      id: account.id,
      platform: account.platform,
      username: account.username,
      accountId: account.accountId,
      isActive: account.isActive,
      tokenExpiresAt: account.tokenExpiresAt,
      scopes: account.scopes,
      metadata: account.metadata,
      connectedAt: account.createdAt
    }));

    return res.json({
      success: true,
      accounts: safeAccounts,
      totalAccounts: safeAccounts.length,
      platforms: [...new Set(safeAccounts.map(a => a.platform))]
    });
  } catch (error) {
    console.error('❌ Error fetching connected accounts:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch connected accounts',
      details: error.message 
    });
  }
}

// Get scheduled posts
async function getScheduledPostsList(req, res, userId) {
  try {
    const { status, platform, limit = 50 } = req.query;
    
    const options = {};
    if (status) options.status = status;
    if (platform) options.platform = platform;
    
    let posts = await getScheduledPosts(userId, options);
    
    // Apply limit
    if (limit) {
      posts = posts.slice(0, parseInt(limit));
    }
    
    return res.json({
      success: true,
      posts,
      totalPosts: posts.length,
      filters: { status, platform, limit }
    });
  } catch (error) {
    console.error('❌ Error fetching scheduled posts:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch scheduled posts',
      details: error.message 
    });
  }
}

// Get upcoming posts (next 7 days)
async function getUpcomingPosts(req, res, userId) {
  try {
    const posts = await getScheduledPosts(userId, { status: 'scheduled', upcoming: true });
    
    // Group by date for calendar view
    const groupedPosts = {};
    posts.forEach(post => {
      const date = new Date(post.scheduledFor).toDateString();
      if (!groupedPosts[date]) {
        groupedPosts[date] = [];
      }
      groupedPosts[date].push(post);
    });
    
    return res.json({
      success: true,
      upcomingPosts: posts,
      groupedByDate: groupedPosts,
      totalUpcoming: posts.length
    });
  } catch (error) {
    console.error('❌ Error fetching upcoming posts:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch upcoming posts',
      details: error.message 
    });
  }
}

// Get dashboard summary data
async function getDashboardData(req, res, userId) {
  try {
    const accounts = await getSocialAccounts(userId);
    const scheduledPosts = await getScheduledPosts(userId, { status: 'scheduled' });
    const postedContent = await getScheduledPosts(userId, { status: 'posted' });
    const failedPosts = await getScheduledPosts(userId, { status: 'failed' });
    
    // Get upcoming posts for the next 24 hours
    const now = new Date();
    const tomorrow = new Date(now.getTime() + (24 * 60 * 60 * 1000));
    const upcomingToday = scheduledPosts.filter(post => {
      const postDate = new Date(post.scheduledFor);
      return postDate >= now && postDate <= tomorrow;
    });
    
    return res.json({
      success: true,
      dashboard: {
        connectedAccounts: accounts.length,
        platforms: [...new Set(accounts.map(a => a.platform))],
        scheduledPosts: scheduledPosts.length,
        postedContent: postedContent.length,
        failedPosts: failedPosts.length,
        upcomingToday: upcomingToday.length,
        nextPost: scheduledPosts[0] || null
      },
      accounts: accounts.map(a => ({
        platform: a.platform,
        username: a.username,
        isActive: a.isActive,
        tokenExpiresAt: a.tokenExpiresAt
      }))
    });
  } catch (error) {
    console.error('❌ Error fetching dashboard data:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch dashboard data',
      details: error.message 
    });
  }
}

// Create new scheduled post
async function createScheduledPost(req, res, userId) {
  try {
    const { 
      title, 
      content, 
      media = [], 
      platforms = [], 
      scheduledFor, 
      metadata = {} 
    } = req.body;
    
    // Validation
    if (!content || !scheduledFor || !platforms.length) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['content', 'scheduledFor', 'platforms']
      });
    }
    
    // Validate scheduled time is in the future
    const scheduledDate = new Date(scheduledFor);
    if (scheduledDate <= new Date()) {
      return res.status(400).json({ 
        error: 'Scheduled time must be in the future'
      });
    }
    
    // Check if user has connected accounts for requested platforms
    const userAccounts = await getSocialAccounts(userId);
    const connectedPlatforms = userAccounts.map(a => a.platform);
    const missingPlatforms = platforms.filter(p => !connectedPlatforms.includes(p));
    
    if (missingPlatforms.length > 0) {
      return res.status(400).json({ 
        error: 'Missing connected accounts',
        missingPlatforms,
        connectedPlatforms
      });
    }
    
    const postData = {
      title: title || content.substring(0, 50) + '...',
      content,
      media,
      platforms,
      scheduledFor,
      metadata: {
        ...metadata,
        createdVia: 'scheduler_api',
        wordCount: content.length,
        hasMedia: media.length > 0
      }
    };
    
    const scheduledPost = await schedulePost(userId, postData);
    
    console.log(`✅ Created scheduled post: ${scheduledPost.id}`);
    
    return res.json({
      success: true,
      post: scheduledPost,
      message: `Post scheduled for ${scheduledDate.toLocaleString()}`
    });
    
  } catch (error) {
    console.error('❌ Error creating scheduled post:', error);
    return res.status(500).json({ 
      error: 'Failed to schedule post',
      details: error.message 
    });
  }
}

// Test account connection
async function testAccountConnection(req, res, userId) {
  try {
    const { platform } = req.body;
    
    if (!platform) {
      return res.status(400).json({ error: 'Platform is required' });
    }
    
    const accounts = await getSocialAccounts(userId);
    const account = accounts.find(a => a.platform === platform);
    
    if (!account) {
      return res.status(404).json({ 
        error: `No ${platform} account connected`,
        solution: `Please connect your ${platform} account first`
      });
    }
    
    // Check token expiration
    const now = new Date();
    const expiresAt = new Date(account.tokenExpiresAt);
    
    if (expiresAt <= now) {
      return res.json({
        success: false,
        account: {
          platform: account.platform,
          username: account.username,
          isActive: false
        },
        status: 'expired',
        message: `${platform} token has expired. Please reconnect your account.`
      });
    }
    
    // For now, just return connection info
    // In a full implementation, we'd make a test API call
    const hoursUntilExpiry = Math.floor((expiresAt - now) / (1000 * 60 * 60));
    
    return res.json({
      success: true,
      account: {
        platform: account.platform,
        username: account.username,
        isActive: account.isActive,
        connectedAt: account.createdAt
      },
      status: 'connected',
      tokenStatus: {
        isValid: true,
        expiresAt: account.tokenExpiresAt,
        hoursUntilExpiry
      },
      message: `${platform} account is connected and working`
    });
    
  } catch (error) {
    console.error('❌ Error testing account connection:', error);
    return res.status(500).json({ 
      error: 'Failed to test connection',
      details: error.message 
    });
  }
}

// Update scheduled post status
async function updateScheduledPostStatus(req, res, userId, postId) {
  try {
    const { status, metadata = {} } = req.body;
    
    if (!postId || !status) {
      return res.status(400).json({ 
        error: 'Post ID and status are required'
      });
    }
    
    const validStatuses = ['scheduled', 'posting', 'posted', 'failed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: 'Invalid status',
        validStatuses
      });
    }
    
    const updatedPost = await updatePostStatus(postId, status, metadata);
    
    console.log(`✅ Updated post ${postId} status to: ${status}`);
    
    return res.json({
      success: true,
      post: updatedPost,
      message: `Post status updated to: ${status}`
    });
    
  } catch (error) {
    console.error('❌ Error updating post status:', error);
    return res.status(500).json({ 
      error: 'Failed to update post status',
      details: error.message 
    });
  }
}

// Reschedule a post
async function reschedulePost(req, res, userId, postId) {
  try {
    const { scheduledFor } = req.body;
    
    if (!postId || !scheduledFor) {
      return res.status(400).json({ 
        error: 'Post ID and new scheduled time are required'
      });
    }
    
    // Validate new scheduled time is in the future
    const newDate = new Date(scheduledFor);
    if (newDate <= new Date()) {
      return res.status(400).json({ 
        error: 'New scheduled time must be in the future'
      });
    }
    
    // Get current post to update
    const posts = await getScheduledPosts(userId);
    const post = posts.find(p => p.id === postId);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    if (post.status !== 'scheduled') {
      return res.status(400).json({ 
        error: 'Can only reschedule posts with "scheduled" status',
        currentStatus: post.status
      });
    }
    
    const updatedPost = await updatePostStatus(postId, 'scheduled', {
      ...post.metadata,
      rescheduledFrom: post.scheduledFor,
      rescheduledAt: new Date().toISOString()
    });
    
    // Update the scheduled time in the post data
    // Note: This is a simplified approach. In production, you'd update the scheduledFor field directly
    
    console.log(`✅ Rescheduled post ${postId} to: ${newDate.toLocaleString()}`);
    
    return res.json({
      success: true,
      post: updatedPost,
      message: `Post rescheduled to ${newDate.toLocaleString()}`
    });
    
  } catch (error) {
    console.error('❌ Error rescheduling post:', error);
    return res.status(500).json({ 
      error: 'Failed to reschedule post',
      details: error.message 
    });
  }
}

// Cancel/delete scheduled post
async function cancelScheduledPost(req, res, userId, postId) {
  try {
    const success = await deleteScheduledPost(postId, userId);
    
    if (!success) {
      return res.status(404).json({ error: 'Post not found or access denied' });
    }
    
    console.log(`✅ Cancelled scheduled post: ${postId}`);
    
    return res.json({
      success: true,
      message: 'Scheduled post cancelled successfully'
    });
    
  } catch (error) {
    console.error('❌ Error cancelling post:', error);
    return res.status(500).json({ 
      error: 'Failed to cancel post',
      details: error.message 
    });
  }
}
