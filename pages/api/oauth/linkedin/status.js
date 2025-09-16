// pages/api/oauth/linkedin/status.js
import { getSocialAccount } from '../../../../lib/database.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // TODO: Get user ID from your authentication system
    // This is a placeholder - implement based on your auth system
    const userId = req.user?.id || 'default_user'; // Replace with actual user ID
    
    const linkedinAccount = await getSocialAccount(userId, 'linkedin');
    
    if (linkedinAccount && linkedinAccount.isActive) {
      // Check if token is still valid
      const now = new Date();
      const tokenExpired = linkedinAccount.expires_at && new Date(linkedinAccount.expires_at) < now;
      
      res.status(200).json({
        connected: !tokenExpired,
        connection: {
          id: linkedinAccount.id,
          name: linkedinAccount.name,
          email: linkedinAccount.email,
          profile_picture: linkedinAccount.profile_picture,
          organizations: linkedinAccount.organizations || [],
          connected_at: linkedinAccount.connected_at,
          expires_at: linkedinAccount.expires_at,
          expired: tokenExpired
        }
      });
    } else {
      res.status(200).json({
        connected: false
      });
    }
  } catch (error) {
    console.error('LinkedIn status check error:', error);
    res.status(500).json({ error: 'Failed to check LinkedIn connection status' });
  }
}
