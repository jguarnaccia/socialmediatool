// pages/api/social-auth/posts/[id].js
// Delete a scheduled post

// Simple in-memory storage for demo (replace with database in production)
let scheduledPosts = [];

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'DELETE') {
    try {
      // Remove post from in-memory storage
      const initialLength = scheduledPosts.length;
      scheduledPosts = scheduledPosts.filter(post => post.id !== id);
      
      if (scheduledPosts.length < initialLength) {
        res.status(200).json({
          success: true,
          message: 'Post deleted successfully'
        });
      } else {
        res.status(404).json({
          success: false,
          error: 'Post not found'
        });
      }
    } catch (error) {
      console.error('Delete post error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete post'
      });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}