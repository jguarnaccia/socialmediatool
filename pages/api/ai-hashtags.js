import OpenAI from 'openai';

// Initialize OpenAI client server-side (more secure)
const openai = new OpenAI({
  apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY,
});

// Helper functions for mock analytics (still needed for formatting)
const generateMockPosts = (popularity) => {
  const ranges = {
    high: ['1.2B', '890M', '654M', '432M'],
    medium: ['234M', '156M', '89M', '67M'],
    low: ['45M', '23M', '12M', '8M']
  };
  const range = ranges[popularity] || ranges.medium;
  return range[Math.floor(Math.random() * range.length)];
};

const mapPopularityToScore = (popularity) => {
  const mapping = {
    high: Math.floor(Math.random() * 3) + 8,
    medium: Math.floor(Math.random() * 3) + 5,
    low: Math.floor(Math.random() * 3) + 2
  };
  return mapping[popularity] || 6;
};

const generateMockEngagement = (confidence) => {
  const base = confidence / 100 * 6;
  const variation = (Math.random() - 0.5) * 2;
  return (base + variation).toFixed(1) + '%';
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { base64Image, platform = 'instagram', caption = '', ultraFast } = req.body;

  if (!base64Image) {
    return res.status(400).json({ error: 'Image data required' });
  }

  if (ultraFast) {
    console.log('⚡ ULTRA-FAST MODE enabled!');
  }

  console.log('🚀 Ultra-fast AI analysis starting...');
  console.log('📋 Platform:', platform);
  console.log('🖼️ Image size:', Math.round(base64Image.length / 1024), 'KB');

  try {

    const platformLimits = {
      instagram: 30,
      tiktok: 100,
      youtube: 15,
      linkedin: 3,
      facebook: 30
    };

    const limit = platformLimits[platform] || 30;
    
    const prompt = `Analyze this ${platform} image. Return JSON array only, no markdown:
[{"tag":"word","confidence":90,"category":"subject","popularity":"medium","reasoning":"brief"}]
Max ${Math.min(8, limit)} accurate hashtags based on what you see.`;

    // Ultra-fast OpenAI Vision settings
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: base64Image,
                detail: "low" // Fastest processing
              }
            }
          ]
        }
      ],
      max_tokens: 300, // Minimal for speed
      temperature: 0, // Fastest, most deterministic
      frequency_penalty: 0,
      presence_penalty: 0
    });

    const aiResponse = response.choices[0].message.content;
    console.log('✅ OpenAI response received');
    
    // Parse JSON response with markdown handling
    let hashtags;
    try {
      // Remove markdown code blocks if present
      let cleanResponse = aiResponse.trim();
      if (cleanResponse.startsWith('```json')) {
        cleanResponse = cleanResponse.replace(/```json\s*/, '').replace(/```\s*$/, '');
      }
      if (cleanResponse.startsWith('```')) {
        cleanResponse = cleanResponse.replace(/```\s*/, '').replace(/```\s*$/, '');
      }
      
      // Find JSON array
      const jsonMatch = cleanResponse.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        console.error('No JSON array found in response:', cleanResponse);
        throw new Error('No JSON array in response');
      }
      
      const jsonString = jsonMatch[0];
      console.log('🔍 Parsing JSON:', jsonString.substring(0, 100) + '...');
      
      hashtags = JSON.parse(jsonString);
      
      // Ensure hashtags is an array
      if (!Array.isArray(hashtags)) {
        throw new Error('Response is not an array');
      }
      
      console.log('✅ Parsed', hashtags.length, 'hashtags from AI');
      
    } catch (parseError) {
      console.error('JSON parse error:', parseError.message);
      console.error('Raw AI response:', aiResponse);
      
      // Provide fallback parsing for common issues
      try {
        // Try to extract individual hashtag objects manually if JSON is malformed
        const tagMatches = aiResponse.match(/"tag":\s*"([^"]+)"/g);
        if (tagMatches && tagMatches.length > 0) {
          console.log('🔧 Using fallback parsing...');
          hashtags = tagMatches.slice(0, 8).map((match, index) => {
            const tag = match.match(/"tag":\s*"([^"]+)"/)[1];
            return {
              tag: tag,
              confidence: 85 - (index * 2),
              category: 'subject',
              popularity: 'medium',
              reasoning: 'extracted from partial response'
            };
          });
          console.log('✅ Fallback parsing successful:', hashtags.length, 'hashtags');
        } else {
          throw new Error('Could not extract hashtags from response');
        }
      } catch (fallbackError) {
        throw new Error('Invalid AI response format - could not parse');
      }
    }

    // Transform to our hashtag format and add mock analytics
    const formattedHashtags = hashtags.map((hashtag, index) => ({
      tag: hashtag.tag.replace('#', ''),
      posts: generateMockPosts(hashtag.popularity),
      popularity: mapPopularityToScore(hashtag.popularity),
      competition: hashtag.popularity,
      trend: index < 3 ? 'rising' : 'stable',
      engagement: generateMockEngagement(hashtag.confidence),
      aiConfidence: hashtag.confidence,
      aiCategory: hashtag.category,
      aiReasoning: hashtag.reasoning
    }));

    console.log('✅ Ultra-fast analysis complete!');
    console.log('⚡ Generated hashtags:', formattedHashtags.map(h => h.tag));
    res.status(200).json({ hashtags: formattedHashtags });

  } catch (error) {
    console.error('❌ OpenAI API error:', error);
    
    // Simple error handling
    res.status(500).json({ 
      error: 'AI analysis failed', 
      details: error.message
    });
  }
}

