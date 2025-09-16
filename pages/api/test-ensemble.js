export default async function handler(req, res) {
  const username = req.query.username || 'nike';
  
  console.log(`🔍 Testing EnsembleData API for ${username}`);
  console.log(`ENSEMBLEDATA_API_KEY exists: ${!!process.env.ENSEMBLEDATA_API_KEY}`);
  console.log(`ENSEMBLEDATA_API_KEY length: ${process.env.ENSEMBLEDATA_API_KEY?.length}`);
  
  try {
    const response = await fetch(`https://ensembledata.com/apis/tt/user/posts?username=${username}&depth=3&token=${process.env.ENSEMBLEDATA_API_KEY}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log(`📡 EnsembleData response status: ${response.status}`);
    
    const responseText = await response.text();
    console.log(`📡 EnsembleData response:`, responseText.substring(0, 300));
    
    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { error: 'Invalid JSON', raw: responseText.substring(0, 500) };
    }
    
    res.status(200).json({
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      data: data,
      apiKeyExists: !!process.env.ENSEMBLEDATA_API_KEY,
      apiKeyLength: process.env.ENSEMBLEDATA_API_KEY?.length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.log(`❌ EnsembleData error:`, error);
    res.status(200).json({
      success: false,
      error: error.message,
      apiKeyExists: !!process.env.ENSEMBLEDATA_API_KEY,
      timestamp: new Date().toISOString()
    });
  }
}
