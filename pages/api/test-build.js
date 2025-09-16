// Simple test API to check if build works
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }
  
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  
  const { username } = req.body || {};
  
  if (!username) {
    return res.status(400).json({ error: 'Username required' });
  }

  console.log(`🚀 Test analysis for: ${username}`);

  // Simple response that definitely works
  return res.status(200).json({
    profile: {
      username: username,
      displayName: username.charAt(0).toUpperCase() + username.slice(1),
      followers: '245.3K',
      engagement: '4.8%',
      avgViews: '127.5K',
      frequency: "Daily",
      tier: "Creator"
    },
    keySuccessFactors: [
      'Authentic content creation',
      'Consistent posting schedule', 
      'Strategic audience engagement',
      'Quality production standards'
    ],
    themes: ['Content Strategy', 'Audience Building', 'Brand Development'],
    videosAnalyzed: 3,
    analysisType: "Test Mode",
    timestamp: new Date().toISOString(),
    debug: `Test analysis for @${username} - Build working!`
  });
}
