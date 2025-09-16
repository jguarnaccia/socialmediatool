// Quick scope debug tool
// Run this after OAuth to see what was actually granted

export default async function handler(req, res) {
  const { userToken } = req.body;
  
  if (!userToken) {
    return res.status(400).json({ error: 'userToken required' });
  }

  try {
    // Check what scopes were actually granted
    const debugResponse = await fetch(
      `https://graph.facebook.com/v23.0/debug_token?input_token=${userToken}&access_token=${process.env.FACEBOOK_APP_ID}|${process.env.FACEBOOK_APP_SECRET}`
    );
    
    const debugData = await debugResponse.json();
    
    console.log('🔐 GRANTED SCOPES:', debugData.data.scopes);
    console.log('🎯 GRANULAR SCOPES:', debugData.data.granular_scopes);
    
    return res.json({
      grantedScopes: debugData.data.scopes,
      granularScopes: debugData.data.granular_scopes,
      requiredScopes: ['pages_show_list', 'pages_read_engagement', 'instagram_basic', 'instagram_content_publish'],
      missingScopes: ['pages_show_list', 'pages_read_engagement', 'instagram_basic', 'instagram_content_publish'].filter(
        scope => !debugData.data.scopes.includes(scope)
      )
    });
    
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}