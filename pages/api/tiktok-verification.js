// pages/api/tiktok-verification.js
// TikTok Domain Verification Handler

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Replace with your actual TikTok verification code
    const verificationCode = 'YOUR_TIKTOK_VERIFICATION_CODE_HERE';
    
    // Set proper headers
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
    
    // Return the verification code
    res.status(200).send(verificationCode);
    
  } catch (error) {
    console.error('TikTok verification error:', error);
    res.status(500).send('Verification failed');
  }
}