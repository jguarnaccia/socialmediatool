// Simple Facebook token test that works with our current app setup
// This bypasses the Graph API Explorer domain issue

export default async function handler(req, res) {
  try {
    // This endpoint will extract the access token from our OAuth callback
    // and immediately test it against Facebook Graph API
    
    const instructions = [
      '🧪 SIMPLE FACEBOOK TEST:',
      '',
      '1. Go to: http://localhost:3000/api/debug/facebook-simple-test',
      '2. Click "Test Facebook OAuth"',
      '3. Complete Facebook login',
      '4. View results immediately',
      '',
      'This will show us exactly what Facebook returns for your account!'
    ];

    if (req.method === 'GET') {
      // Show instructions
      return res.json({
        success: true,
        instructions: instructions.join('\n'),
        testButton: 'Click to test Facebook OAuth',
        redirectToTest: '/api/debug/facebook-oauth-test'
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });

  } catch (error) {
    return res.status(500).json({ 
      error: 'Test failed',
      details: error.message 
    });
  }
}
