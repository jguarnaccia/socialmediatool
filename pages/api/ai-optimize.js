// 🎯 ENHANCED AI CONTENT OPTIMIZER API ENDPOINT
// Returns comprehensive optimization data with detailed suggestions

import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req, res) {
  console.log('🎯 Enhanced AI Content Optimizer API called');
  console.log('📋 Request method:', req.method);
  console.log('🔑 OpenAI API key exists:', !!process.env.OPENAI_API_KEY);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { 
      base64Image, 
      caption, 
      hashtags = [], 
      platform = 'instagram',
      postTime = '19:30',
      followerCount = 1000,
      accountType = 'personal'
    } = req.body;

    console.log('📝 Request data:', {
      hasImage: !!base64Image,
      captionLength: caption?.length || 0,
      hashtagCount: hashtags.length,
      platform,
      followerCount
    });

    // Validate required fields
    if (!base64Image) {
      console.log('❌ No image provided');
      return res.status(400).json({ error: 'Image is required for optimization' });
    }
    
    if (!caption || caption.trim().length < 5) {
      console.log('❌ Caption too short or missing');
      return res.status(400).json({ error: 'Caption must be at least 5 characters' });
    }

    if (!process.env.OPENAI_API_KEY) {
      console.log('❌ No OpenAI API key found, using enhanced fallback');
      return getEnhancedFallbackOptimization(req.body, res);
    }

    console.log('🤖 Starting Enhanced AI Content Optimization...');

    // Advanced optimization prompt for comprehensive analysis
    const prompt = `You are a WORLD-CLASS social media optimization expert with encyclopedic knowledge of every topic imaginable. You understand sports, food, travel, fashion, technology, lifestyle, business, art, nature, animals, cars, architecture, and EVERY subject that could appear in social media.

Your task: Analyze this ${platform} content and provide HYPER-SPECIFIC optimizations based on the EXACT subject matter shown.

CURRENT CONTENT:
- Caption: "${caption}"
- Platform: ${platform} 
- Hashtags: ${hashtags.join(', ') || 'None'}
- Scheduled Time: ${postTime}
- Follower Count: ~${followerCount}

CRITICAL INTELLIGENCE REQUIREMENTS:

🔍 DEEP CONTENT ANALYSIS:
1. Identify the EXACT subject in the image (person, object, location, activity, etc.)
2. If it's a person - who are they? What are they known for?
3. If it's a location - where is it? What's special about it?
4. If it's food - what type? What cuisine? What occasion?
5. If it's an activity - what sport/hobby? What level?
6. If it's an object - what brand? What purpose? What context?

🧠 CONTEXTUAL UNDERSTANDING:
- Understand the SPECIFIC context of what's being posted
- Know the terminology, slang, and language of that niche
- Recognize trends, seasons, events relevant to that subject
- Understand the target audience for that type of content

📝 INTELLIGENT OPTIMIZATIONS:
For Stephen Curry post → Basketball/NBA specific language, Warriors references, basketball terminology
For beach post → Ocean/vacation vibes, summer terms, travel hashtags
For food post → Cuisine type, cooking terms, restaurant/recipe language
For car post → Auto terminology, brand specifics, enthusiast language
For pet post → Animal-specific terms, pet owner community language

Your suggestions must be SO SPECIFIC that someone looking at them would immediately know what the content is about.

EXAMPLES OF INTELLIGENCE:
❌ BAD (Generic): "Add engaging question"
✅ GOOD (Specific): "Add basketball debate question: 'Who's your pick for greatest shooter of all time?'"

❌ BAD (Generic): "#trending #viral #content"
✅ GOOD (Specific): "#StephenCurry #Warriors #NBA #Basketball #ThreePointer #ChefCurry #DubNation #BayArea"

❌ BAD (Generic): "Tell us more about this moment"
✅ GOOD (Specific): "This clutch performance reminds us why Curry changed the game forever 🏀"

RESPOND WITH SPECIFIC SUGGESTIONS FOR THE ACTUAL CONTENT:

{
  "original_analysis": {
    "content_type": "[basketball/food/travel/fashion/etc]",
    "subject_identified": "[Stephen Curry/beach sunset/Italian pasta/etc]",
    "performance_score": 72,
    "visual_score": 78,
    "caption_score": 65,
    "hashtag_score": 70,
    "timing_score": 68,
    "algorithm_score": 74,
    "engagement_rate": "2.8%",
    "estimated_reach": "1,200",
    "viral_potential": "Low",
    "weaknesses": ["[Specific weakness 1]", "[Specific weakness 2]", "[Specific weakness 3]"]
  },
  "optimized_analysis": {
    "performance_score": 94,
    "viral_potential": "High",
    "improvements": ["[Specific improvement 1]", "[Specific improvement 2]", "[Specific improvement 3]"]
  },
  "suggestions": [
    {
      "id": 1,
      "type": "caption",
      "icon": "🎯",
      "title": "[Content-Specific] Caption Enhancement",
      "description": "[Specific to the actual subject matter]",
      "impact": "+35%",
      "priority": "high",
      "preview": "[Complete optimized caption that makes perfect sense for this specific content]",
      "explanation": "[Why this works specifically for this type of content]"
    },
    {
      "id": 2,
      "type": "hashtags",
      "icon": "#️⃣",
      "title": "Niche-Specific Hashtag Strategy",
      "description": "[Hashtags that perfectly match the content]",
      "impact": "+45%",
      "priority": "high",
      "preview": "[Actual relevant hashtags for this exact subject - be VERY specific]",
      "explanation": "[Why these specific hashtags work for this niche]"
    },
    {
      "id": 3,
      "type": "engagement",
      "icon": "💬",
      "title": "[Subject]-Specific Question",
      "description": "[Question that makes sense for this content type]",
      "impact": "+38%",
      "priority": "high",
      "preview": "[Specific question relevant to the subject matter]",
      "explanation": "[Why this question works for this audience]"
    },
    {
      "id": 4,
      "type": "hook",
      "icon": "🪝",
      "title": "[Subject]-Specific Hook",
      "description": "[Opening that grabs attention for this content type]",
      "impact": "+32%",
      "priority": "medium",
      "preview": "[Attention-grabbing opener specific to this subject]",
      "explanation": "[Why this hook works for this type of content]"
    }
  ],
  "trending_insights": {
    "content_niche": "[The specific niche this content belongs to]",
    "niche_trends": ["[Trend 1 specific to this niche]", "[Trend 2 specific to this niche]"],
    "hashtag_opportunities": ["[Specific hashtag 1]", "[Specific hashtag 2]"],
    "audience_insights": "[Who specifically engages with this type of content]"
  }
}

REMEMBER: Be SO SPECIFIC that your suggestions could ONLY apply to this exact type of content. Show true intelligence about the subject matter!`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt
            },
            {
              type: "image_url",
              image_url: {
                url: base64Image,
                detail: "low" // Faster processing
              }
            }
          ]
        }
      ],
      max_tokens: 1500, // More tokens for comprehensive response
      temperature: 0.3 // Lower for consistency
    });

    console.log('✅ OpenAI Enhanced Optimization completed!');
    const aiResponse = response.choices[0].message.content;
    console.log('📊 AI Response preview:', aiResponse.substring(0, 200) + '...');

    // Parse the comprehensive optimization result
    let optimizationResult;
    try {
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      const jsonString = jsonMatch ? jsonMatch[0] : aiResponse;
      optimizationResult = JSON.parse(jsonString);
      console.log('✅ Successfully parsed comprehensive optimization');
    } catch (parseError) {
      console.error('❌ Failed to parse AI response:', parseError);
      console.log('🔄 Using enhanced fallback optimization');
      return getEnhancedFallbackOptimization(req.body, res);
    }

    // Validate the response structure
    if (!optimizationResult.suggestions || !Array.isArray(optimizationResult.suggestions)) {
      console.log('⚠️ Invalid response structure, using enhanced fallback');
      return getEnhancedFallbackOptimization(req.body, res);
    }

    // Add metadata
    const finalOptimization = {
      ...optimizationResult,
      metadata: {
        platform: platform,
        follower_count: followerCount,
        account_type: accountType,
        original_caption_length: caption.length,
        hashtag_count: hashtags.length,
        analyzed_at: new Date().toISOString(),
        optimization_id: `opt-${Date.now()}`,
        api_version: "2.0-enhanced"
      }
    };

    console.log(`🎉 Enhanced optimization generated successfully!`);
    console.log(`📊 Original Score: ${finalOptimization.original_analysis.performance_score}/100`);
    console.log(`📈 Optimized Score: ${finalOptimization.optimized_analysis.performance_score}/100`);
    console.log(`🚀 Suggestions: ${finalOptimization.suggestions.length}`);

    res.status(200).json({
      success: true,
      optimization: finalOptimization,
      analyzed_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Enhanced AI optimization error:', error);
    console.error('❌ Error details:', {
      message: error.message,
      stack: error.stack?.substring(0, 500)
    });
    
    return getEnhancedFallbackOptimization(req.body, res);
  }
}

// 🔄 Enhanced fallback with comprehensive suggestions
function getEnhancedFallbackOptimization(requestData, res) {
  const { 
    caption = '', 
    hashtags = [], 
    platform = 'instagram',
    postTime = '19:30',
    followerCount = 1000 
  } = requestData;

  console.log('🔄 Generating enhanced fallback optimization');

  const originalScore = Math.floor(Math.random() * 20) + 65; // 65-85
  const optimizedScore = Math.min(95, originalScore + Math.floor(Math.random() * 15) + 15); // +15-30
  const improvement = optimizedScore - originalScore;

  // Analyze current content for intelligent suggestions
  const hasQuestion = caption.includes('?');
  const hasEmojis = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu.test(caption);
  const isShort = caption.length < 50;
  const hasGenericHashtags = hashtags.some(tag => 
    ['#love', '#instagood', '#photooftheday', '#beautiful', '#happy'].includes(tag.toLowerCase())
  );

  // Generate intelligent suggestions based on current content
  const suggestions = [];
  let suggestionId = 1;

  // Caption improvements
  if (!hasQuestion) {
    suggestions.push({
      id: suggestionId++,
      type: "caption",
      icon: "❓",
      title: "Add Engaging Question",
      description: "Start with a question to boost comment engagement",
      impact: "+25%",
      priority: "high",
      preview: "What do you think about this? 🤔 " + caption,
      explanation: "Questions can increase comment rates by up to 25%"
    });
  }

  if (isShort) {
    suggestions.push({
      id: suggestionId++,
      type: "caption",
      icon: "📝",
      title: "Expand Caption Length",
      description: "Add more context and storytelling to increase engagement",
      impact: "+18%",
      priority: "medium",
      preview: caption + " ✨ Tell us more about this moment and what inspired you to share it!",
      explanation: "Longer captions (50-150 characters) tend to perform better on " + platform
    });
  }

  if (!hasEmojis) {
    suggestions.push({
      id: suggestionId++,
      type: "emoji",
      icon: "😍",
      title: "Add Strategic Emojis",
      description: "Include relevant emojis to improve visual appeal",
      impact: "+12%",
      priority: "low",
      preview: caption.replace(/\./g, ' ✨').replace(/!/g, ' 🔥'),
      explanation: "Strategic emoji placement can improve engagement by 12%"
    });
  }

  // Hashtag improvements
  if (hasGenericHashtags || hashtags.length < 5) {
    suggestions.push({
      id: suggestionId++,
      type: "hashtags",
      icon: "#️⃣",
      title: "Optimize Hashtag Strategy",
      description: "Replace generic tags with niche-specific hashtags",
      impact: "+20%",
      priority: "high",
      preview: "#contentcreator #lifestyle #authentic #community #trending2024",
      explanation: "Niche hashtags have 3x better engagement than oversaturated ones"
    });
  }

  // Timing optimization
  const currentHour = parseInt(postTime.split(':')[0]);
  if (currentHour < 17 || currentHour > 21) {
    suggestions.push({
      id: suggestionId++,
      type: "timing",
      icon: "⏰",
      title: "Optimal Posting Time",
      description: "Schedule for peak engagement hours",
      impact: "+30%",
      priority: "medium",
      preview: "7:30 PM - Tuesday",
      explanation: "Most " + platform + " users are active between 7-9 PM"
    });
  }

  // Platform-specific suggestions
  if (platform === 'instagram') {
    suggestions.push({
      id: suggestionId++,
      type: "strategy",
      icon: "📱",
      title: "Instagram Algorithm Boost",
      description: "Encourage saves and shares for algorithm favor",
      impact: "+15%",
      priority: "medium",
      preview: caption + " 💾 Save this post if you found it helpful!",
      explanation: "Instagram prioritizes content that gets saved and shared"
    });
  }

  const fallbackResult = {
    original_analysis: {
      performance_score: originalScore,
      engagement_rate: "2.5%",
      estimated_reach: Math.floor(followerCount * 0.8).toString(),
      weaknesses: [
        hasGenericHashtags ? "Generic hashtags detected" : "Hashtag optimization opportunity",
        !hasQuestion ? "Missing engagement hook" : "Good engagement hook",
        isShort ? "Caption could be longer" : "Good caption length"
      ].filter(Boolean)
    },
    optimized_analysis: {
      performance_score: optimizedScore,
      engagement_rate: (2.5 + (improvement * 0.1)).toFixed(1) + "%",
      estimated_reach: Math.floor(followerCount * (0.8 + improvement * 0.02)).toString(),
      improvements: [
        "Enhanced hashtag strategy",
        "Improved engagement hooks",
        "Optimized posting schedule"
      ]
    },
    suggestions: suggestions,
    improvement_summary: {
      performance_boost: `+${improvement}%`,
      score_increase: improvement,
      predicted_engagement: `+${Math.floor(improvement * 2)}%`,
      predicted_reach: `+${Math.floor(improvement * 1.5)}%`
    },
    metadata: {
      platform: platform,
      follower_count: followerCount,
      original_caption_length: caption.length,
      hashtag_count: hashtags.length,
      analyzed_at: new Date().toISOString(),
      optimization_id: `fallback-${Date.now()}`,
      fallback: true
    }
  };

  console.log(`🎉 Enhanced fallback optimization generated!`);
  console.log(`📊 Suggestions: ${fallbackResult.suggestions.length}`);
  console.log(`📈 Score improvement: +${improvement} points`);

  return res.status(200).json({
    success: true,
    optimization: fallbackResult,
    fallback: true,
    analyzed_at: new Date().toISOString()
  });
}