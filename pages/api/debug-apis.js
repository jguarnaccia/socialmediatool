// Debug API endpoint to test FIXED external APIs individually
export default async function handler(req, res) {
  const results = {
    timestamp: new Date().toISOString(),
    apiTests: {}
  };

  // Test EnsembleData API with CORRECT endpoint
  try {
    console.log('Testing EnsembleData API with correct endpoint...');
    const ensembleResponse = await fetch(`https://ensembledata.com/apis/tt/user/posts?username=nike&depth=1&token=${process.env.ENSEMBLEDATA_API_KEY}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    results.apiTests.ensembleData = {
      status: ensembleResponse.status,
      ok: ensembleResponse.ok,
      statusText: ensembleResponse.statusText,
      url: `https://ensembledata.com/apis/tt/user/posts?username=nike&depth=1&token=***`,
      headers: Object.fromEntries(ensembleResponse.headers.entries())
    };
    
    if (ensembleResponse.ok) {
      const data = await ensembleResponse.json();
      results.apiTests.ensembleData.hasData = !!data;
      results.apiTests.ensembleData.dataKeys = Object.keys(data || {});
      results.apiTests.ensembleData.dataPreview = JSON.stringify(data).substring(0, 200) + '...';
    } else {
      const errorText = await ensembleResponse.text();
      results.apiTests.ensembleData.error = errorText;
    }
  } catch (error) {
    results.apiTests.ensembleData = {
      error: error.message,
      type: 'fetch_error'
    };
  }

  // Test ScrapTik (Most Popular RapidAPI)
  try {
    console.log('Testing ScrapTik API...');
    const scrapTikResponse = await fetch(`https://scraptik.p.rapidapi.com/user-posts?username=nike&count=3`, {
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'scraptik.p.rapidapi.com'
      }
    });
    
    results.apiTests.scrapTik = {
      status: scrapTikResponse.status,
      ok: scrapTikResponse.ok,
      statusText: scrapTikResponse.statusText,
      url: 'https://scraptik.p.rapidapi.com/user-posts?username=nike&count=3',
      headers: Object.fromEntries(scrapTikResponse.headers.entries())
    };
    
    if (scrapTikResponse.ok) {
      const data = await scrapTikResponse.json();
      results.apiTests.scrapTik.hasData = !!data;
      results.apiTests.scrapTik.dataKeys = Object.keys(data || {});
      results.apiTests.scrapTik.dataPreview = JSON.stringify(data).substring(0, 200) + '...';
    } else {
      const errorText = await scrapTikResponse.text();
      results.apiTests.scrapTik.error = errorText;
    }
  } catch (error) {
    results.apiTests.scrapTik = {
      error: error.message,
      type: 'fetch_error'
    };
  }

  // Test TikTok Scraper7 API
  try {
    console.log('Testing TikTok Scraper7 API...');
    const tikTokScraper7Response = await fetch(`https://tiktok-scraper7.p.rapidapi.com/user/info?username=nike`, {
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'tiktok-scraper7.p.rapidapi.com'
      }
    });
    
    results.apiTests.tikTokScraper7 = {
      status: tikTokScraper7Response.status,
      ok: tikTokScraper7Response.ok,
      statusText: tikTokScraper7Response.statusText,
      url: 'https://tiktok-scraper7.p.rapidapi.com/user/info?username=nike',
      headers: Object.fromEntries(tikTokScraper7Response.headers.entries())
    };
    
    if (tikTokScraper7Response.ok) {
      const data = await tikTokScraper7Response.json();
      results.apiTests.tikTokScraper7.hasData = !!data;
      results.apiTests.tikTokScraper7.dataKeys = Object.keys(data || {});
      results.apiTests.tikTokScraper7.dataPreview = JSON.stringify(data).substring(0, 200) + '...';
    } else {
      const errorText = await tikTokScraper7Response.text();
      results.apiTests.tikTokScraper7.error = errorText;
    }
  } catch (error) {
    results.apiTests.tikTokScraper7 = {
      error: error.message,
      type: 'fetch_error'
    };
  }

  // Test Simple TikTok API (another option)
  try {
    console.log('Testing Alternative TikTok API...');
    const altResponse = await fetch(`https://tiktok-scrapper-videos-music-challenges-downloader.p.rapidapi.com/user/info?username=nike`, {
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'tiktok-scrapper-videos-music-challenges-downloader.p.rapidapi.com'
      }
    });
    
    results.apiTests.alternativeTikTok = {
      status: altResponse.status,
      ok: altResponse.ok,
      statusText: altResponse.statusText,
      url: 'https://tiktok-scrapper-videos-music-challenges-downloader.p.rapidapi.com/user/info?username=nike',
      headers: Object.fromEntries(altResponse.headers.entries())
    };
    
    if (altResponse.ok) {
      const data = await altResponse.json();
      results.apiTests.alternativeTikTok.hasData = !!data;
      results.apiTests.alternativeTikTok.dataKeys = Object.keys(data || {});
      results.apiTests.alternativeTikTok.dataPreview = JSON.stringify(data).substring(0, 200) + '...';
    } else {
      const errorText = await altResponse.text();
      results.apiTests.alternativeTikTok.error = errorText;
    }
  } catch (error) {
    results.apiTests.alternativeTikTok = {
      error: error.message,
      type: 'fetch_error'
    };
  }

  // Environment check
  results.environment = {
    hasEnsembleKey: !!process.env.ENSEMBLEDATA_API_KEY,
    hasRapidKey: !!process.env.RAPIDAPI_KEY,
    hasApifyKey: !!process.env.APIFY_API_KEY,
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
    vercelEnv: process.env.VERCEL_ENV || 'unknown',
    keyPreviews: {
      ensemble: process.env.ENSEMBLEDATA_API_KEY?.substring(0, 8) + '...',
      rapid: process.env.RAPIDAPI_KEY?.substring(0, 8) + '...',
      apify: process.env.APIFY_API_KEY?.substring(0, 8) + '...',
      gemini: process.env.GEMINI_API_KEY?.substring(0, 8) + '...'
    }
  };

  res.status(200).json(results);
}