// Facebook OAuth Test Callback - Shows exactly what Facebook returns
// This will display the raw Facebook API response to debug the pages issue

export default async function handler(req, res) {
  const { code, state, error, error_description } = req.query;
  
  if (error) {
    return res.status(400).json({
      error: 'Facebook OAuth failed',
      details: error_description || error
    });
  }
  
  if (!code) {
    return res.status(400).json({ error: 'No authorization code received' });
  }

  try {
    const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
    const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET;
    const redirectUri = `http://localhost:3000/api/debug/facebook-oauth-callback`;
    
    console.log('🧪 Facebook Debug Test - Exchanging code for token...');
    
    // Exchange code for access token
    const tokenResponse = await fetch('https://graph.facebook.com/v18.0/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: FACEBOOK_APP_ID,
        client_secret: FACEBOOK_APP_SECRET,
        redirect_uri: redirectUri,
        code: code
      })
    });
    
    const tokenData = await tokenResponse.json();
    console.log('🔑 Token Response:', tokenData);
    
    if (tokenData.error) {
      return res.status(400).json({
        error: 'Token exchange failed',
        details: tokenData
      });
    }
    
    const accessToken = tokenData.access_token;
    
    // Test all relevant Facebook endpoints
    const tests = {};
    
    // Test 1: User info
    console.log('👤 Testing /me endpoint...');
    const meResponse = await fetch(`https://graph.facebook.com/v18.0/me?access_token=${accessToken}`);
    tests.userInfo = await meResponse.json();
    
    // Test 2: User accounts/pages  
    console.log('📄 Testing /me/accounts endpoint...');
    const accountsResponse = await fetch(`https://graph.facebook.com/v18.0/me/accounts?access_token=${accessToken}`);
    tests.pages = await accountsResponse.json();
    
    // Test 3: Permissions
    console.log('🔐 Testing /me/permissions endpoint...');
    const permissionsResponse = await fetch(`https://graph.facebook.com/v18.0/me/permissions?access_token=${accessToken}`);
    tests.permissions = await permissionsResponse.json();
    
    // Test 4: Try alternative pages endpoint
    console.log('📋 Testing alternative pages endpoint...');
    const altPagesResponse = await fetch(`https://graph.facebook.com/v18.0/me?fields=accounts{name,id,access_token}&access_token=${accessToken}`);
    tests.alternativePages = await altPagesResponse.json();
    
    console.log('📊 All Test Results:', JSON.stringify(tests, null, 2));
    
    // Return comprehensive debug info as HTML for easy viewing
    const debugHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Facebook API Debug Results</title>
      <style>
        body { font-family: monospace; margin: 20px; background: #1a1a1a; color: #fff; }
        .section { margin: 20px 0; padding: 15px; border: 1px solid #333; border-radius: 8px; }
        .success { background: #0f2f0f; border-color: #0f7b0f; }
        .error { background: #2f0f0f; border-color: #7b0f0f; }
        pre { background: #000; padding: 10px; border-radius: 4px; overflow-x: auto; }
        h2 { color: #4a9eff; }
        .status { font-weight: bold; }
      </style>
    </head>
    <body>
      <h1>🧪 Facebook Graph API Debug Results</h1>
      
      <div class="section ${tests.userInfo?.error ? 'error' : 'success'}">
        <h2>👤 User Info (/me)</h2>
        <div class="status">${tests.userInfo?.error ? '❌ ERROR' : '✅ SUCCESS'}</div>
        <pre>${JSON.stringify(tests.userInfo, null, 2)}</pre>
      </div>
      
      <div class="section ${tests.pages?.error || !tests.pages?.data?.length ? 'error' : 'success'}">
        <h2>📄 Pages (/me/accounts)</h2>
        <div class="status">${tests.pages?.error || !tests.pages?.data?.length ? '❌ NO PAGES FOUND' : '✅ PAGES FOUND'}</div>
        <pre>${JSON.stringify(tests.pages, null, 2)}</pre>
        ${tests.pages?.data?.length ? `<p><strong>✅ Found ${tests.pages.data.length} page(s)!</strong></p>` : '<p><strong>❌ This is why OAuth is failing!</strong></p>'}
      </div>
      
      <div class="section">
        <h2>🔐 Permissions (/me/permissions)</h2>
        <pre>${JSON.stringify(tests.permissions, null, 2)}</pre>
      </div>
      
      <div class="section">
        <h2>📋 Alternative Pages Test</h2>
        <pre>${JSON.stringify(tests.alternativePages, null, 2)}</pre>
      </div>
      
      <div class="section">
        <h2>🎯 Analysis</h2>
        <ul>
          <li><strong>Access Token:</strong> ${accessToken ? '✅ Valid' : '❌ Missing'}</li>
          <li><strong>User Authenticated:</strong> ${tests.userInfo?.name ? '✅ ' + tests.userInfo.name : '❌ Failed'}</li>
          <li><strong>Pages Permission:</strong> ${tests.permissions?.data?.find(p => p.permission === 'pages_show_list')?.status || 'Not Found'}</li>
          <li><strong>Pages Found:</strong> ${tests.pages?.data?.length || 0}</li>
        </ul>
        
        ${!tests.pages?.data?.length ? `
        <h3>🔧 Possible Solutions:</h3>
        <ol>
          <li><strong>Check Page Ownership:</strong> Make sure you own/admin the Facebook page</li>
          <li><strong>App Review:</strong> Some permissions might need Facebook app review</li>
          <li><strong>Page Type:</strong> Personal pages vs Business pages have different API access</li>
          <li><strong>Development Mode:</strong> Facebook apps in dev mode have restrictions</li>
        </ol>
        ` : '<h3>🎉 Great! Pages were found. The OAuth should work now.</h3>'}
      </div>
      
      <p><a href="http://localhost:3000" style="color: #4a9eff;">← Back to Social Media Scheduler</a></p>
    </body>
    </html>
    `;
    
    return res.setHeader('Content-Type', 'text/html').status(200).send(debugHtml);
    
  } catch (error) {
    console.error('❌ Facebook debug callback error:', error);
    return res.status(500).json({
      error: 'Debug test failed',
      details: error.message
    });
  }
}
