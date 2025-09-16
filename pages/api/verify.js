// Simple verification endpoint for TikTok
export default function handler(req, res) {
  res.status(200).json({ 
    status: 'verified',
    timestamp: new Date().toISOString(),
    app: 'Social Media Scheduler',
    pages: {
      terms: '/terms',
      privacy: '/privacy'
    }
  });
}