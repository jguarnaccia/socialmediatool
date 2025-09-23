/**
 * Real AI Optimizer Service - connects to your actual OpenAI optimization API
 */

export const AIOptimizerService = {
  /**
   * Optimize content using your REAL AI optimization API
   * @param {Object} contentData - Content to optimize
   * @returns {Promise<Object>} Real optimization results from OpenAI
   */
  async optimizeContent(contentData) {
    console.log('🎯 REAL AIOptimizerService.optimizeContent called');
    console.log('📋 Content data:', {
      hasImage: !!contentData.base64Image,
      captionLength: contentData.caption?.length || 0,
      platform: contentData.platform,
      followerCount: contentData.followerCount
    });

    try {
      // Call your REAL /api/ai-optimize endpoint
      const response = await fetch('/api/ai-optimize', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({
          base64Image: contentData.base64Image,
          caption: contentData.caption,
          hashtags: contentData.hashtags || [],
          platform: contentData.platform || 'instagram',
          postTime: contentData.postTime || '19:30',
          followerCount: contentData.followerCount || 1000,
          accountType: contentData.accountType || 'personal'
        })
      });

      console.log('📡 API Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Real AI optimization API error:', errorData);
        throw new Error(errorData.error || `API request failed: ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ REAL AI optimization successful!');
      console.log('📊 Optimization score:', result.optimization?.optimized_analysis?.performance_score || 'N/A');
      console.log('🎯 Suggestions count:', result.optimization?.suggestions?.length || 0);
      
      return result;
      
    } catch (error) {
      console.error('❌ REAL AI optimization error:', error);
      throw error;
    }
  },

  /**
   * Convert file to base64
   * @param {File} file - File to convert
   * @returns {Promise<string>} Base64 string
   */
  async fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
};

export default AIOptimizerService;
