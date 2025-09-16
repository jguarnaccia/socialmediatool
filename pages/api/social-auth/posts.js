// pages/api/social-auth/posts.js
// Enhanced Multi-Platform Posts API v2.0.0
// Manage scheduled posts across all platforms

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      // Get all scheduled posts
      const posts = await getAllScheduledPosts();
      res.status(200).json({ success: true, posts });
    } catch (error) {
      console.error('Error fetching posts:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch posts' });
    }
  } else if (req.method === 'POST') {
    try {
      // Create new scheduled post
      const { postData } = req.body;
      const savedPost = await createScheduledPost(postData);
      res.status(201).json({ success: true, post: savedPost });
    } catch (error) {
      console.error('Error creating post:', error);
      res.status(500).json({ success: false, error: 'Failed to create post' });
    }
  } else if (req.method === 'PUT') {
    try {
      // Update existing scheduled post
      const { postId, updateData } = req.body;
      const updatedPost = await updateScheduledPost(postId, updateData);
      res.status(200).json({ success: true, post: updatedPost });
    } catch (error) {
      console.error('Error updating post:', error);
      res.status(500).json({ success: false, error: 'Failed to update post' });
    }
  } else if (req.method === 'DELETE') {
    try {
      // Delete scheduled post
      const { postId } = req.body;
      await deleteScheduledPost(postId);
      res.status(200).json({ success: true, message: 'Post deleted successfully' });
    } catch (error) {
      console.error('Error deleting post:', error);
      res.status(500).json({ success: false, error: 'Failed to delete post' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function getAllScheduledPosts() {
  const fs = require('fs');
  const path = require('path');
  
  try {
    // Create data directory if it doesn't exist
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    const filePath = path.join(dataDir, 'scheduled_posts.json');
    
    if (!fs.existsSync(filePath)) {
      // Initialize with demo posts
      const initialPosts = [
        {
          id: 'post_1',
          title: 'Welcome to Multi-Platform Posting!',
          content: 'Excited to share our new social media scheduler that posts to Instagram, Facebook, LinkedIn, TikTok, and YouTube simultaneously! 🚀 #socialmedia #automation #marketing',
          platforms: ['instagram', 'facebook', 'linkedin'],
          media: [
            {
              type: 'image',
              url: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800',
              thumbnail: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=300'
            }
          ],
          tags: ['socialmedia', 'automation', 'marketing'],
          status: 'scheduled',
          scheduled_for: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
          created: new Date(),
          userId: 'demo-user'
        },
        {
          id: 'post_2',
          title: 'Behind the Scenes: Building Our Platform',
          content: 'Here\'s a sneak peek at how we built this comprehensive social media scheduling platform. From OAuth integration to multi-platform posting! 💡',
          platforms: ['youtube', 'linkedin'],
          media: [
            {
              type: 'video',
              url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
              thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=300'
            }
          ],
          tags: ['tutorial', 'development', 'tech'],
          status: 'published',
          scheduled_for: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
          published_at: new Date(Date.now() - 4 * 60 * 60 * 1000),
          created: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
          userId: 'demo-user'
        },
        {
          id: 'post_3',
          title: 'Quick TikTok Update',
          content: 'Check out this amazing feature we just launched! 🎉 #viral #tech #innovation',
          platforms: ['tiktok', 'instagram'],
          media: [
            {
              type: 'video',
              url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_640x360_1mb.mp4',
              thumbnail: 'https://images.unsplash.com/photo-1611605698335-8b1569810432?w=300'
            }
          ],
          tags: ['viral', 'tech', 'innovation'],
          status: 'processing',
          scheduled_for: new Date(),
          created: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
          userId: 'demo-user'
        }
      ];
      
      fs.writeFileSync(filePath, JSON.stringify(initialPosts, null, 2));
      return initialPosts;
    }
    
    const fileData = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    console.error('Error reading posts:', error);
    return [];
  }
}

async function createScheduledPost(postData) {
  const fs = require('fs');
  const path = require('path');
  
  try {
    const dataDir = path.join(process.cwd(), 'data');
    const filePath = path.join(dataDir, 'scheduled_posts.json');
    
    let posts = [];
    if (fs.existsSync(filePath)) {
      const fileData = fs.readFileSync(filePath, 'utf8');
      posts = JSON.parse(fileData);
    }
    
    const newPost = {
      ...postData,
      id: 'post_' + Date.now(),
      created: new Date(),
      userId: 'demo-user',
      status: postData.scheduled_for ? 'scheduled' : 'published'
    };
    
    posts.push(newPost);
    
    fs.writeFileSync(filePath, JSON.stringify(posts, null, 2));
    
    console.log('✅ Created new scheduled post:', newPost.title);
    
    return newPost;
  } catch (error) {
    console.error('Error creating post:', error);
    throw error;
  }
}

async function updateScheduledPost(postId, updateData) {
  const fs = require('fs');
  const path = require('path');
  
  try {
    const filePath = path.join(process.cwd(), 'data', 'scheduled_posts.json');
    
    if (!fs.existsSync(filePath)) {
      throw new Error('No posts found');
    }
    
    const fileData = fs.readFileSync(filePath, 'utf8');
    let posts = JSON.parse(fileData);
    
    const postIndex = posts.findIndex(post => post.id === postId);
    if (postIndex === -1) {
      throw new Error('Post not found');
    }
    
    posts[postIndex] = {
      ...posts[postIndex],
      ...updateData,
      updated: new Date()
    };
    
    fs.writeFileSync(filePath, JSON.stringify(posts, null, 2));
    
    console.log('✅ Updated scheduled post:', posts[postIndex].title);
    
    return posts[postIndex];
  } catch (error) {
    console.error('Error updating post:', error);
    throw error;
  }
}

async function deleteScheduledPost(postId) {
  const fs = require('fs');
  const path = require('path');
  
  try {
    const filePath = path.join(process.cwd(), 'data', 'scheduled_posts.json');
    
    if (!fs.existsSync(filePath)) {
      return false;
    }
    
    const fileData = fs.readFileSync(filePath, 'utf8');
    let posts = JSON.parse(fileData);
    
    const postIndex = posts.findIndex(post => post.id === postId);
    if (postIndex === -1) {
      throw new Error('Post not found');
    }
    
    const deletedPost = posts[postIndex];
    posts.splice(postIndex, 1);
    
    fs.writeFileSync(filePath, JSON.stringify(posts, null, 2));
    
    console.log('✅ Deleted scheduled post:', deletedPost.title);
    
    return true;
  } catch (error) {
    console.error('Error deleting post:', error);
    throw error;
  }
}