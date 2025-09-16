export default async function handler(req, res) {
  const username = req.query.username || 'nike';
  
  console.log(`🔍 Testing EnsembleData API specifically for ${username}`);
  console.log(`API key exists: ${!!process.env.ENSEMBLEDATA_API_KEY}`);
  console.log(`API key: ${process.env.ENSEMBLEDATA_API_KEY}`);
  
  try {
    // Test with CORRECT EnsembleData API format
    const endpoints = [
      `https://ensembledata.com/apis/tt/user/info?username=${username}&token=${process.env.ENSEMBLEDATA_API_KEY}`,
      `https://ensembledata.com/apis/tt/user/posts?username=${username}&depth=3&token=${process.env.ENSEMBLEDATA_API_KEY}`
    ];
    
    const results = [];
    
    for (const endpoint of endpoints) {
      try {
        console.log(`📍 Testing: ${endpoint}`);
        
        const response = await fetch(endpoint, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        const responseText = await response.text();
        console.log(`📡 Status: ${response.status}`);
        console.log(`📡 Response: ${responseText.substring(0, 500)}`);
        
        let data;
        try {
          data = JSON.parse(responseText);
        } catch {
          data = { error: 'Invalid JSON', raw: responseText.substring(0, 500) };
        }
        
        results.push({
          endpoint,
          status: response.status,
          success: response.ok,
          data: data
        });
        
      } catch (error) {
        console.log(`❌ ${endpoint} error:`, error.message);
        results.push({
          endpoint,
          error: error.message
        });
      }
    }
    
    res.status(200).json({
      username,
      apiKey: process.env.ENSEMBLEDATA_API_KEY,
      results,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.log(`❌ Overall error:`, error);
    res.status(200).json({
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}
