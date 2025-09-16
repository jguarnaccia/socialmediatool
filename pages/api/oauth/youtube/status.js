// pages/api/oauth/youtube/status.js
import { getSocialAccount } from '../../../../lib/database.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // TODO: Get user ID from your authentication system
    // This is a placeholder - implement based on your auth system
    const userId = req.user?.id || 'default_user'; // Replace with actual user ID
    
    const youtubeAccount = await getSocialAccount(userId, 'youtube');
    
    if (youtubeAccount && youtubeAccount.isActive) {
      // Check if token is still valid
      const now = new Date();
      const tokenExpired = youtubeAccount.expires_at && new Date(youtubeAccount.expires_at) < now;
      
      res.status(200).json({
        connected: !tokenExpired,
        connection: {
          id: youtubeAccount.id,
          name: youtubeAccount.name,
          email: youtubeAccount.email,
          profile_picture: youtubeAccount.profile_picture,
          channel_id: youtubeAccount.channel_id,
          channel_title: youtubeAccount.channel_title,
          channel_description: youtubeAccount.channel_description,
          channel_thumbnail: youtubeAccount.channel_thumbnail,
          channel_subscriber_count: youtubeAccount.channel_subscriber_count,
          channel_video_count: youtubeAccount.channel_video_count,
          channel_view_count: youtubeAccount.channel_view_count,
          connected_at: youtubeAccount.connected_at,
          expires_at: youtubeAccount.expires_at,
          expired: tokenExpired
        }
      });
    } else {
      res.status(200).json({
        connected: false
      });
    }
  } catch (error) {
    console.error('YouTube status check error:', error);
    res.status(500).json({ error: 'Failed to check YouTube connection status' });
  }
}
