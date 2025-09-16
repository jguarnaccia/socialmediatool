export default function handler(req, res) {
  res.status(200).json({
    RAPIDAPI_KEY: !!process.env.RAPIDAPI_KEY,
    ENSEMBLEDATA_API_KEY: !!process.env.ENSEMBLEDATA_API_KEY,
    GEMINI_API_KEY: !!process.env.GEMINI_API_KEY,
    APIFY_API_KEY: !!process.env.APIFY_API_KEY,
    // Show first 10 chars to verify they're there
    RAPIDAPI_PREVIEW: process.env.RAPIDAPI_KEY?.substring(0, 10) + '...',
    ENSEMBLEDATA_PREVIEW: process.env.ENSEMBLEDATA_API_KEY?.substring(0, 10) + '...',
    GEMINI_PREVIEW: process.env.GEMINI_API_KEY?.substring(0, 10) + '...',
    APIFY_PREVIEW: process.env.APIFY_API_KEY?.substring(0, 10) + '...'
  });
}