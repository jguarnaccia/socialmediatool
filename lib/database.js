/**
 * Database service for social media accounts and posts
 * Mock implementation - replace with real database when ready
 */

// In-memory storage (replace with real database)
let socialAccounts = [];
let posts = [];
let analytics = {};

/**
 * Get social accounts for a user
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of social accounts
 */
export async function getSocialAccounts(userId = 'default_user') {
  return socialAccounts.filter(account => account.userId === userId);
}

/**
 * Save a social account for a user
 * @param {string} userId - User ID
 * @param {string} platform - Platform name (instagram, facebook, etc.)
 * @param {Object} accountData - Account data
 * @returns {Promise<Object>} Saved account
 */
export async function saveSocialAccount(userId, platform, accountData) {
  const existingIndex = socialAccounts.findIndex(
    acc => acc.userId === userId && acc.platform === platform
  );
  
  const accountRecord = {
    id: existingIndex >= 0 ? socialAccounts[existingIndex].id : Date.now().toString(),
    userId,
    platform: platform.toLowerCase(),
    username: accountData.username || accountData.name || 'Unknown',
    accountId: accountData.id || accountData.accountId || Date.now().toString(),
    accessToken: accountData.accessToken,
    refreshToken: accountData.refreshToken,
    tokenExpiresAt: accountData.expiresAt || accountData.tokenExpiresAt,
    isActive: true,
    createdAt: existingIndex >= 0 ? socialAccounts[existingIndex].createdAt : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    metadata: accountData.metadata || {}
  };
  
  if (existingIndex >= 0) {
    socialAccounts[existingIndex] = accountRecord;
  } else {
    socialAccounts.push(accountRecord);
  }
  
  return accountRecord;
}

/**
 * Remove a social account for a user
 * @param {string} userId - User ID
 * @param {string} platform - Platform name
 * @returns {Promise<boolean>} Success status
 */
export async function removeSocialAccount(userId, platform) {
  const index = socialAccounts.findIndex(
    acc => acc.userId === userId && acc.platform === platform.toLowerCase()
  );
  
  if (index >= 0) {
    socialAccounts.splice(index, 1);
    return true;
  }
  
  return false;
}

/**
 * Save a post
 * @param {Object} post - Post data
 * @returns {Promise<Object>} Saved post with ID
 */
export async function savePost(post) {
  const postWithId = { 
    ...post, 
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  posts.push(postWithId);
  return postWithId;
}

/**
 * Get all posts
 * @returns {Promise<Array>} Array of posts
 */
export async function getPosts() {
  return posts;
}

/**
 * Get a specific post by ID
 * @param {string} id - Post ID
 * @returns {Promise<Object|null>} Post or null if not found
 */
export async function getPost(id) {
  return posts.find(post => post.id === id) || null;
}

/**
 * Update a post
 * @param {string} id - Post ID
 * @param {Object} updates - Updates to apply
 * @returns {Promise<Object|null>} Updated post or null if not found
 */
export async function updatePost(id, updates) {
  const index = posts.findIndex(post => post.id === id);
  if (index >= 0) {
    posts[index] = { 
      ...posts[index], 
      ...updates, 
      updatedAt: new Date().toISOString() 
    };
    return posts[index];
  }
  return null;
}

/**
 * Delete a post
 * @param {string} id - Post ID
 * @returns {Promise<boolean>} Success status
 */
export async function deletePost(id) {
  const index = posts.findIndex(post => post.id === id);
  if (index >= 0) {
    posts.splice(index, 1);
    return true;
  }
  return false;
}

/**
 * Get analytics for a platform
 * @param {string} platform - Platform name
 * @returns {Promise<Object>} Analytics data
 */
export async function getAnalytics(platform) {
  return analytics[platform] || {
    followers: 0,
    engagement: 0,
    posts: 0,
    reach: 0
  };
}

/**
 * Save analytics for a platform
 * @param {string} platform - Platform name
 * @param {Object} data - Analytics data
 * @returns {Promise<Object>} Saved analytics
 */
export async function saveAnalytics(platform, data) {
  analytics[platform] = data;
  return data;
}
