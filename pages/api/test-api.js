export default async function handler(req, res) {
  const username = req.query.username || 'nike';
  
  console.log(`🔍 Testing Influencers.club API for ${username}`);
  console.log(`API key exists: ${!!process.env.INFLUENCERS_CLUB_API_KEY}`);
  console.log(`API key length: ${process.env.INFLUENCERS_CLUB_API_KEY?.length}`);
  
  // Try different possible endpoints
  const endpoints = [
    `https://api.influencers.club/v1/enrich/handle?platform=tiktok&handle=${username}`,
    `https://api.influencers.club/v1/creator/tiktok/${username}`,
    `https://api.influencers.club/enrich?platform=tiktok&handle=${username}`,
    `https://influencers.club/api/v1/enrich?platform=tiktok&handle=${username}`
  ];
  
  const results = [];
  
  for (const endpoint of endpoints) {
    try {
      console.log(`📍 Trying endpoint: ${endpoint}`);
      
      const response = await fetch(endpoint, {
        headers: {
          'Authorization': `Bearer ${process.env.INFLUENCERS_CLUB_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log(`📡 ${endpoint} - Status: ${response.status}`);
      
      const responseText = await response.text();
      console.log(`📡 ${endpoint} - Response:`, responseText.substring(0, 200));
      
      results.push({
        endpoint,
        status: response.status,
        statusText: response.statusText,
        success: response.ok,
        response: responseText.substring(0, 500)
      });
      
      if (response.ok) {
        // Found working endpoint
        break;
      }
      
    } catch (error) {
      console.log(`❌ ${endpoint} - Error:`, error.message);
      results.push({
        endpoint,
        error: error.message
      });
    }
  }
  
  res.status(200).json({
    username,
    apiKeyExists: !!process.env.INFLUENCERS_CLUB_API_KEY,
    apiKeyLength: process.env.INFLUENCERS_CLUB_API_KEY?.length,
    results,
    timestamp: new Date().toISOString()
  });
}
