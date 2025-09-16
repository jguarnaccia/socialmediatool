// pages/api/social-auth/accounts/[id].js
// Delete a connected account

// Simple in-memory storage for demo (replace with database in production)
let connectedAccounts = [];

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'DELETE') {
    try {
      // Remove account from in-memory storage
      const initialLength = connectedAccounts.length;
      connectedAccounts = connectedAccounts.filter(acc => acc.id !== id);
      
      if (connectedAccounts.length < initialLength) {
        res.status(200).json({
          success: true,
          message: 'Account disconnected successfully'
        });
      } else {
        res.status(404).json({
          success: false,
          error: 'Account not found'
        });
      }
    } catch (error) {
      console.error('Delete account error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete account'
      });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}