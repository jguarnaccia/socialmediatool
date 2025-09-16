// Direct Facebook Graph API Test
// Test what Facebook returns for the authenticated user

export default async function handler(req, res) {
  try {
    // Get a fresh Facebook access token using our OAuth flow
    const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
    const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET;
    
    if (!FACEBOOK_APP_ID || !FACEBOOK_APP_SECRET) {
      return res.status(500).json({ error: 'Facebook credentials not configured' });
    }

    // Generate test OAuth URL that user can use manually
    const testAuthUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
      `client_id=${FACEBOOK_APP_ID}&` +
      `redirect_uri=https://developers.facebook.com/tools/explorer/&` +
      `scope=pages_show_list,pages_read_engagement&` +
      `response_type=token`;

    return res.json({
      success: true,
      message: 'Manual Facebook Graph API Test',
      instructions: [
        '1. Open the URL below in a new tab',
        '2. Complete Facebook OAuth',
        '3. Copy the access_token from the URL',
        '4. Go to Graph API Explorer: https://developers.facebook.com/tools/explorer',
        '5. Paste the token and test these endpoints:',
        '   - /me (should show your user info)',
        '   - /me/accounts (should show your pages)',
        '   - /me/permissions (should show granted permissions)'
      ],
      testUrl: testAuthUrl,
      expectedResults: {
        '/me': 'Your Facebook user information',
        '/me/accounts': 'Your Facebook pages (should include Empire Results)',
        '/me/permissions': 'Should include pages_show_list with status: granted'
      },
      troubleshooting: {
        ifNoPages: [
          'Check if you are the page creator/owner',
          'Verify page is published (not draft)',
          'Try adding pages_manage_metadata permission'
        ],
        ifNoPermissions: [
          'App might need to be submitted for review',
          'Try using Facebook Login for Websites instead of Graph API'
        ]
      }
    });

  } catch (error) {
    return res.status(500).json({ 
      error: 'Test setup failed',
      details: error.message 
    });
  }
}
