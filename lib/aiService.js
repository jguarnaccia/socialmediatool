/**
 * Real AI Service for hashtag analysis - connects to your actual API
 */

/**
 * Analyzes an image using your real OpenAI implementation and suggests relevant hashtags
 * @param {string} base64Image - Base64 encoded image data
 * @param {string} platform - Social media platform (instagram, tiktok, etc.)
 * @param {string} caption - Optional caption context
 * @returns {Promise<Array>} Array of hashtag objects with analytics
 */
export async function analyzeImageForHashtags(base64Image, platform = 'instagram', caption = '') {
  try {
    console.log('🤖 Starting REAL AI hashtag analysis...');
    console.log('📋 Platform:', platform);
    console.log('🖼️ Image size:', Math.round(base64Image.length / 1024), 'KB');
    
    // Call your REAL API endpoint
    const response = await fetch('/api/ai-hashtags', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        base64Image,
        platform,
        caption,
        ultraFast: true
      })
    });
    
    console.log('📡 API Response status:', response.status);
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ API Error:', errorData);
      throw new Error(errorData.error || `API request failed: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('✅ REAL AI Analysis complete!');
    console.log('🏷️ Generated hashtags:', result.hashtags?.length || 0);
    
    return result.hashtags || [];
    
  } catch (error) {
    console.error('❌ REAL AI hashtag analysis failed:', error);
    
    // Only throw error - no fallbacks, force real AI
    throw new Error(`AI hashtag analysis failed: ${error.message}`);
  }
}

export default { analyzeImageForHashtags };
