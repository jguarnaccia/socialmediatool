// Quick Apify fix - temporarily disable until we debug the 400 error
// Your EnsembleData + Gemini system is working perfectly!

// Simple working version for now
async function tryApifyAPI(username) {
  // Temporarily disable Apify to avoid 400 errors
  console.log(`🔍 Apify temporarily disabled - using intelligent fallback instead`);
  throw new Error('Apify temporarily disabled for debugging');
  
  /* 
  TODO: Debug the 400 error - likely issues:
  1. Wrong actor name (should be clockworks/tiktok-profile-scraper)
  2. Wrong input format (profiles vs username)
  3. API key permissions
  4. Rate limits
  */
}

// When ready to re-enable, use this format:
/*
async function tryApifyAPI(username) {
  if (!process.env.APIFY_API_KEY) {
    throw new Error('Apify API key not found');
  }
  
  console.log(`🔍 Trying Apify for ${username}...`);
  
  try {
    const response = await fetch(`https://api.apify.com/v2/acts/clockworks~tiktok-profile-scraper/run-sync-get-dataset-items?token=${process.env.APIFY_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profiles: [username], // Try just username
        resultsPerPage: 10
      })
    });
    
    const errorText = await response.text();
    console.log(`Apify response: ${response.status} - ${errorText}`);
    
    if (!response.ok) {
      throw new Error(`Apify error: ${response.status} - ${errorText}`);
    }
    
    const data = JSON.parse(errorText);
    // Process data...
    
  } catch (error) {
    console.log(`❌ Apify error: ${error.message}`);
    throw error;
  }
}
*/
