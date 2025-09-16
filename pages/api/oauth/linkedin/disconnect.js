// pages/api/oauth/linkedin/disconnect.js
import { removeSocialAccount } from '../../../../lib/database.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // TODO: Get user ID from your authentication system
    // This is a placeholder - implement based on your auth system
    const userId = req.user?.id || 'default_user'; // Replace with actual user ID
    
    const success = await removeSocialAccount(userId, 'linkedin');
    
    if (success) {
      res.status(200).json({ 
        success: true, 
        message: 'LinkedIn account disconnected successfully' 
      });
    } else {
      res.status(404).json({ 
        error: 'LinkedIn account not found or already disconnected' 
      });
    }
  } catch (error) {
    console.error('LinkedIn disconnect error:', error);
    res.status(500).json({ error: 'Failed to disconnect LinkedIn account' });
  }
}
