// Social Media Accounts API v2.1.0 - Enhanced Multi-Platform Support
// Get connected social media accounts using improved database system

import { getSocialAccounts, saveSocialAccount, removeSocialAccount } from '../../../lib/database.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      // Get all connected social media accounts for the default user
      const userId = req.query.userId || 'default_user';
      const accounts = await getSocialAccounts(userId);
      
      // Format accounts for frontend (hide sensitive data)
      const formattedAccounts = accounts.map(account => ({
        id: account.id,
        platform: account.platform.toUpperCase(),
        username: account.username,
        accountId: account.accountId,
        isActive: account.isActive,
        createdAt: account.createdAt,
        updatedAt: account.updatedAt,
        metadata: account.metadata || {},
        // Don't expose tokens in GET requests
        hasValidToken: !!(account.accessToken && 
          (!account.tokenExpiresAt || new Date(account.tokenExpiresAt) > new Date()))
      }));
      
      console.log(`📊 Retrieved ${formattedAccounts.length} accounts for user: ${userId}`);
      
      res.status(200).json({ 
        success: true, 
        accounts: formattedAccounts,
        count: formattedAccounts.length,
        userId 
      });
    } catch (error) {
      console.error('❌ Error fetching accounts:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch accounts' });
    }
  } 
  else if (req.method === 'POST') {
    try {
      // Save or update social media account
      const { platform, accountData, userId } = req.body;
      const userIdToUse = userId || 'default_user';
      
      if (!platform || !accountData) {
        return res.status(400).json({ 
          success: false, 
          error: 'Platform and accountData are required' 
        });
      }

      const savedAccount = await saveSocialAccount(userIdToUse, platform.toLowerCase(), accountData);
      
      // Format response (hide sensitive data)
      const responseAccount = {
        id: savedAccount.id,
        platform: savedAccount.platform.toUpperCase(),
        username: savedAccount.username,
        accountId: savedAccount.accountId,
        isActive: savedAccount.isActive,
        createdAt: savedAccount.createdAt,
        updatedAt: savedAccount.updatedAt,
        metadata: savedAccount.metadata || {}
      };
      
      res.status(201).json({ 
        success: true, 
        account: responseAccount,
        message: `${platform} account saved successfully`
      });
    } catch (error) {
      console.error('❌ Error saving account:', error);
      res.status(500).json({ success: false, error: 'Failed to save account' });
    }
  } 
  else if (req.method === 'DELETE') {
    try {
      // Disconnect/delete social media account
      const { platform, userId } = req.body;
      const userIdToUse = userId || 'default_user';
      
      if (!platform) {
        return res.status(400).json({ 
          success: false, 
          error: 'Platform is required' 
        });
      }

      const success = await removeSocialAccount(userIdToUse, platform.toLowerCase());
      
      if (success) {
        res.status(200).json({ 
          success: true, 
          message: `${platform} account disconnected successfully` 
        });
      } else {
        res.status(404).json({ 
          success: false, 
          error: `No ${platform} account found for user` 
        });
      }
    } catch (error) {
      console.error('❌ Error disconnecting account:', error);
      res.status(500).json({ success: false, error: 'Failed to disconnect account' });
    }
  } 
  else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}