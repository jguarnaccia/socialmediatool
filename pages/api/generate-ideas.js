// pages/api/generate-ideas.js
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { niche = 'general' } = req.body;

    if (!process.env.GOOGLE_AI_API_KEY) {
      console.log('⚠️  Google AI API key not found');
      return res.status(500).json({ error: 'Google AI API key not configured' });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `Generate 6 creative social media content ideas for the ${niche} niche. Each idea should be engaging, trendy, and suitable for TikTok or Instagram.

For each idea, provide:
- title: A catchy, attention-grabbing title
- description: A brief description of the content (2-3 sentences)
- type: The content type (Tutorial, Entertainment, Behind-the-Scenes, Trending, Educational, etc.)
- hashtags: 5-7 relevant hashtags (without the # symbol)

Return the response as a JSON object with an "ideas" array. Make the ideas diverse and engaging.

Example format:
{
  "ideas": [
    {
      "title": "5-Minute Morning Routine That Changed My Life",
      "description": "Show your simple but effective morning routine that boosts productivity and mood. Include 3-4 quick habits that viewers can easily adopt.",
      "type": "Tutorial",
      "hashtags": ["morningroutine", "productivity", "wellness", "lifehacks", "selfcare"]
    }
  ]
}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Clean up the response to extract JSON
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    let ideas;
    try {
      const parsed = JSON.parse(text);
      ideas = parsed.ideas || [];
    } catch (parseError) {
      console.log('Failed to parse AI response, using fallback ideas');
      // Fallback content ideas
      ideas = [
        {
          title: "Day in My Life as a [Your Job]",
          description: "Show your authentic daily routine and work process. People love behind-the-scenes content that makes you relatable.",
          type: "Behind-the-Scenes",
          hashtags: ["dayinmylife", "behindthescenes", "work", "routine", "authentic"]
        },
        {
          title: "Things I Wish I Knew at 20",
          description: "Share valuable life lessons and advice that would have helped your younger self. This type of content is highly shareable.",
          type: "Educational",
          hashtags: ["lifelessons", "advice", "wisdom", "growth", "motivation"]
        },
        {
          title: "Recreating Viral Food Trends",
          description: "Try making popular food trends from social media and give your honest review. Food content always performs well.",
          type: "Trending",
          hashtags: ["foodtrend", "cooking", "viral", "foodie", "recipe"]
        }
      ];
    }

    console.log(`✅ Generated ${ideas.length} content ideas`);

    res.status(200).json({
      success: true,
      ideas: ideas.slice(0, 6), // Limit to 6 ideas
      niche
    });

  } catch (error) {
    console.error('❌ Error generating ideas:', error);
    
    // Return fallback ideas on error
    const fallbackIdeas = [
      {
        title: "My Biggest Mistake and What I Learned",
        description: "Share a personal failure story and the valuable lesson you learned. Vulnerability creates strong connections with your audience.",
        type: "Educational",
        hashtags: ["mistakes", "lessons", "growth", "motivation", "real"]
      },
      {
        title: "Rating Weird Amazon Products",
        description: "Buy and test unusual products from Amazon and give honest reviews. This format is entertaining and helpful for viewers.",
        type: "Entertainment",
        hashtags: ["amazon", "review", "weird", "products", "funny"]
      },
      {
        title: "30-Second Life Hacks That Actually Work",
        description: "Demonstrate quick, practical tips that solve everyday problems. Keep it short and actionable for maximum engagement.",
        type: "Tutorial",
        hashtags: ["lifehacks", "tips", "productivity", "helpful", "quick"]
      }
    ];

    res.status(200).json({
      success: true,
      ideas: fallbackIdeas,
      niche,
      note: "Fallback ideas provided due to API error"
    });
  }
}
