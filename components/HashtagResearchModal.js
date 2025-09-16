import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  Search, Hash, TrendingUp, Copy, 
  MapPin, Target, Save, Plus, X, 
  CheckCircle, ArrowUp, ArrowDown,
  Minus, RotateCcw, ChevronDown, ChevronRight, Bookmark,
  Sparkles, Upload, Loader2
} from 'lucide-react';
import PropTypes from 'prop-types';
import { analyzeImageForHashtags } from '../lib/aiService';

const HashtagResearchModal = ({ 
  isOpen, 
  onClose, 
  onHashtagSelect, 
  selectedPlatform = 'instagram',
  isDarkMode = false 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('trending');
  const [selectedHashtags, setSelectedHashtags] = useState([]);
  const [savedSets, setSavedSets] = useState([]);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [filterOptions, setFilterOptions] = useState({
    popularity: 'all',
    competition: 'all',
    trend: 'all'
  });
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [analysisStage, setAnalysisStage] = useState('');
  const [analysisProgress, setAnalysisProgress] = useState(0);

  // Mock hashtag data with analytics
  const HASHTAG_DATA = {
    trending: [
      { tag: 'instagram', posts: '1.2B', popularity: 10, competition: 'high', trend: 'stable', engagement: '4.2%' },
      { tag: 'love', posts: '2.1B', popularity: 10, competition: 'high', trend: 'stable', engagement: '5.1%' },
      { tag: 'instagood', posts: '1.6B', popularity: 9, competition: 'high', trend: 'rising', engagement: '4.8%' },
      { tag: 'photooftheday', posts: '915M', popularity: 8, competition: 'high', trend: 'stable', engagement: '3.9%' },
      { tag: 'beautiful', posts: '788M', popularity: 8, competition: 'medium', trend: 'rising', engagement: '4.3%' },
      { tag: 'happy', posts: '654M', popularity: 7, competition: 'medium', trend: 'stable', engagement: '5.2%' },
      { tag: 'fashion', posts: '432M', popularity: 7, competition: 'high', trend: 'rising', engagement: '3.7%' },
      { tag: 'art', posts: '389M', popularity: 6, competition: 'medium', trend: 'stable', engagement: '4.1%' }
    ],
    
    categories: {
      lifestyle: [
        { tag: 'lifestyle', posts: '298M', popularity: 6, competition: 'medium', trend: 'stable', engagement: '4.2%' },
        { tag: 'dailylife', posts: '125M', popularity: 5, competition: 'low', trend: 'rising', engagement: '5.8%' },
        { tag: 'mindfulness', posts: '89M', popularity: 4, competition: 'low', trend: 'rising', engagement: '6.1%' },
        { tag: 'wellness', posts: '156M', popularity: 5, competition: 'medium', trend: 'rising', engagement: '5.4%' },
        { tag: 'selfcare', posts: '134M', popularity: 5, competition: 'medium', trend: 'rising', engagement: '5.7%' },
        { tag: 'minimalism', posts: '67M', popularity: 4, competition: 'low', trend: 'stable', engagement: '6.3%' },
        { tag: 'hygge', posts: '23M', popularity: 3, competition: 'low', trend: 'stable', engagement: '7.1%' },
        { tag: 'slowliving', posts: '45M', popularity: 3, competition: 'low', trend: 'rising', engagement: '6.8%' }
      ],

      fitness: [
        { tag: 'fitness', posts: '456M', popularity: 8, competition: 'high', trend: 'stable', engagement: '4.5%' },
        { tag: 'workout', posts: '234M', popularity: 6, competition: 'medium', trend: 'stable', engagement: '5.1%' },
        { tag: 'gym', posts: '189M', popularity: 6, competition: 'medium', trend: 'stable', engagement: '4.8%' },
        { tag: 'health', posts: '345M', popularity: 7, competition: 'high', trend: 'rising', engagement: '4.2%' },
        { tag: 'bodybuilding', posts: '89M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '5.6%' },
        { tag: 'yoga', posts: '123M', popularity: 5, competition: 'medium', trend: 'rising', engagement: '5.9%' },
        { tag: 'running', posts: '156M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '5.3%' },
        { tag: 'cardio', posts: '78M', popularity: 4, competition: 'medium', trend: 'stable', engagement: '5.4%' },
        { tag: 'strength', posts: '67M', popularity: 4, competition: 'medium', trend: 'rising', engagement: '5.8%' },
        { tag: 'crossfit', posts: '45M', popularity: 4, competition: 'medium', trend: 'stable', engagement: '6.2%' }
      ],

      business: [
        { tag: 'entrepreneur', posts: '187M', popularity: 6, competition: 'medium', trend: 'stable', engagement: '4.8%' },
        { tag: 'startup', posts: '134M', popularity: 5, competition: 'medium', trend: 'rising', engagement: '5.2%' },
        { tag: 'business', posts: '276M', popularity: 7, competition: 'high', trend: 'stable', engagement: '3.9%' },
        { tag: 'marketing', posts: '198M', popularity: 6, competition: 'medium', trend: 'stable', engagement: '4.3%' },
        { tag: 'leadership', posts: '89M', popularity: 5, competition: 'medium', trend: 'rising', engagement: '5.6%' },
        { tag: 'branding', posts: '67M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '5.3%' },
        { tag: 'motivation', posts: '345M', popularity: 7, competition: 'high', trend: 'stable', engagement: '4.7%' },
        { tag: 'success', posts: '289M', popularity: 7, competition: 'high', trend: 'stable', engagement: '4.4%' },
        { tag: 'mindset', posts: '167M', popularity: 6, competition: 'medium', trend: 'rising', engagement: '5.5%' }
      ],

      food: [
        { tag: 'food', posts: '456M', popularity: 8, competition: 'high', trend: 'stable', engagement: '4.5%' },
        { tag: 'foodie', posts: '312M', popularity: 7, competition: 'medium', trend: 'stable', engagement: '5.1%' },
        { tag: 'cooking', posts: '167M', popularity: 6, competition: 'medium', trend: 'rising', engagement: '5.6%' },
        { tag: 'recipe', posts: '234M', popularity: 7, competition: 'medium', trend: 'stable', engagement: '5.3%' },
        { tag: 'homecooking', posts: '89M', popularity: 5, competition: 'medium', trend: 'rising', engagement: '6.1%' },
        { tag: 'baking', posts: '123M', popularity: 6, competition: 'medium', trend: 'stable', engagement: '5.8%' },
        { tag: 'vegan', posts: '178M', popularity: 6, competition: 'medium', trend: 'rising', engagement: '5.9%' },
        { tag: 'vegetarian', posts: '134M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '5.7%' },
        { tag: 'keto', posts: '89M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '5.5%' },
        { tag: 'glutenfree', posts: '67M', popularity: 4, competition: 'medium', trend: 'stable', engagement: '6.2%' },
        { tag: 'plantbased', posts: '78M', popularity: 5, competition: 'medium', trend: 'rising', engagement: '6.4%' }
      ],

      travel: [
        { tag: 'travel', posts: '567M', popularity: 8, competition: 'high', trend: 'stable', engagement: '4.1%' },
        { tag: 'wanderlust', posts: '134M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '4.7%' },
        { tag: 'adventure', posts: '198M', popularity: 6, competition: 'medium', trend: 'rising', engagement: '5.3%' },
        { tag: 'explore', posts: '234M', popularity: 6, competition: 'medium', trend: 'rising', engagement: '4.9%' },
        { tag: 'vacation', posts: '289M', popularity: 7, competition: 'high', trend: 'stable', engagement: '4.2%' },
        { tag: 'solotravel', posts: '78M', popularity: 5, competition: 'medium', trend: 'rising', engagement: '6.1%' },
        { tag: 'backpacking', posts: '45M', popularity: 4, competition: 'low', trend: 'stable', engagement: '6.3%' },
        { tag: 'roadtrip', posts: '67M', popularity: 4, competition: 'medium', trend: 'rising', engagement: '5.8%' },
        { tag: 'digitalnomad', posts: '34M', popularity: 4, competition: 'medium', trend: 'rising', engagement: '6.9%' },
        { tag: 'hiking', posts: '123M', popularity: 5, competition: 'medium', trend: 'rising', engagement: '5.7%' }
      ],

      fashion: [
        { tag: 'fashion', posts: '432M', popularity: 7, competition: 'high', trend: 'rising', engagement: '3.7%' },
        { tag: 'style', posts: '298M', popularity: 7, competition: 'high', trend: 'stable', engagement: '4.1%' },
        { tag: 'outfit', posts: '234M', popularity: 6, competition: 'high', trend: 'stable', engagement: '4.3%' },
        { tag: 'ootd', posts: '189M', popularity: 6, competition: 'high', trend: 'stable', engagement: '4.0%' },
        { tag: 'vintage', posts: '167M', popularity: 6, competition: 'medium', trend: 'rising', engagement: '5.1%' },
        { tag: 'thrift', posts: '78M', popularity: 5, competition: 'medium', trend: 'rising', engagement: '5.8%' },
        { tag: 'sustainablefashion', posts: '45M', popularity: 4, competition: 'medium', trend: 'rising', engagement: '6.7%' },
        { tag: 'streetstyle', posts: '89M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '5.2%' }
      ],

      beauty: [
        { tag: 'beauty', posts: '345M', popularity: 7, competition: 'high', trend: 'stable', engagement: '4.3%' },
        { tag: 'makeup', posts: '234M', popularity: 6, competition: 'high', trend: 'stable', engagement: '4.6%' },
        { tag: 'skincare', posts: '189M', popularity: 6, competition: 'medium', trend: 'rising', engagement: '5.2%' },
        { tag: 'glowup', posts: '67M', popularity: 5, competition: 'medium', trend: 'rising', engagement: '6.1%' },
        { tag: 'naturalskincare', posts: '45M', popularity: 4, competition: 'medium', trend: 'rising', engagement: '6.4%' },
        { tag: 'makeupartist', posts: '123M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '5.1%' },
        { tag: 'beautytips', posts: '78M', popularity: 4, competition: 'medium', trend: 'stable', engagement: '5.5%' },
        { tag: 'haircare', posts: '123M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '5.4%' }
      ],

      tech: [
        { tag: 'technology', posts: '156M', popularity: 6, competition: 'medium', trend: 'stable', engagement: '4.8%' },
        { tag: 'tech', posts: '234M', popularity: 6, competition: 'medium', trend: 'stable', engagement: '4.5%' },
        { tag: 'ai', posts: '45M', popularity: 8, competition: 'medium', trend: 'rising', engagement: '6.8%' },
        { tag: 'innovation', posts: '89M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '5.1%' },
        { tag: 'coding', posts: '67M', popularity: 4, competition: 'medium', trend: 'stable', engagement: '5.8%' },
        { tag: 'programming', posts: '56M', popularity: 4, competition: 'medium', trend: 'stable', engagement: '5.6%' },
        { tag: 'apple', posts: '167M', popularity: 6, competition: 'high', trend: 'stable', engagement: '4.1%' },
        { tag: 'gaming', posts: '234M', popularity: 6, competition: 'high', trend: 'stable', engagement: '4.8%' }
      ],

      photography: [
        { tag: 'photography', posts: '567M', popularity: 8, competition: 'high', trend: 'stable', engagement: '4.2%' },
        { tag: 'photo', posts: '1.1B', popularity: 9, competition: 'high', trend: 'stable', engagement: '3.8%' },
        { tag: 'photographer', posts: '234M', popularity: 6, competition: 'high', trend: 'stable', engagement: '4.5%' },
        { tag: 'portraitphotography', posts: '89M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '5.3%' },
        { tag: 'landscapephotography', posts: '67M', popularity: 4, competition: 'medium', trend: 'stable', engagement: '5.7%' },
        { tag: 'streetphotography', posts: '56M', popularity: 4, competition: 'medium', trend: 'stable', engagement: '5.9%' },
        { tag: 'blackandwhite', posts: '123M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '5.2%' },
        { tag: 'canon', posts: '89M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '4.9%' }
      ]
    },

    location: [
      { tag: 'newyork', posts: '234M', popularity: 6, competition: 'high', trend: 'stable', engagement: '3.8%' },
      { tag: 'losangeles', posts: '198M', popularity: 6, competition: 'high', trend: 'stable', engagement: '3.9%' },
      { tag: 'chicago', posts: '123M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '4.2%' },
      { tag: 'miami', posts: '156M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '4.1%' },
      { tag: 'sanfrancisco', posts: '89M', popularity: 4, competition: 'medium', trend: 'stable', engagement: '4.3%' },
      { tag: 'austin', posts: '56M', popularity: 4, competition: 'medium', trend: 'rising', engagement: '4.8%' },
      { tag: 'london', posts: '187M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '4.2%' },
      { tag: 'paris', posts: '176M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '4.1%' },
      { tag: 'tokyo', posts: '145M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '4.3%' },
      { tag: 'dubai', posts: '123M', popularity: 5, competition: 'medium', trend: 'rising', engagement: '4.4%' },
      { tag: 'sydney', posts: '78M', popularity: 4, competition: 'medium', trend: 'stable', engagement: '4.6%' },
      { tag: 'amsterdam', posts: '67M', popularity: 4, competition: 'medium', trend: 'stable', engagement: '4.7%' },
      { tag: 'california', posts: '234M', popularity: 6, competition: 'high', trend: 'stable', engagement: '3.9%' },
      { tag: 'florida', posts: '156M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '4.1%' },
      { tag: 'texas', posts: '134M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '4.2%' },
      { tag: 'hawaii', posts: '123M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '4.8%' },
      { tag: 'usa', posts: '345M', popularity: 7, competition: 'high', trend: 'stable', engagement: '3.7%' },
      { tag: 'canada', posts: '123M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '4.2%' },
      { tag: 'australia', posts: '98M', popularity: 4, competition: 'medium', trend: 'stable', engagement: '4.5%' },
      { tag: 'japan', posts: '167M', popularity: 5, competition: 'medium', trend: 'stable', engagement: '4.1%' }
    ]
  };

  // Platform-specific hashtag limits
  const PLATFORM_LIMITS = {
    instagram: 30,
    facebook: 30,
    tiktok: 100,
    youtube: 15,
    linkedin: 3
  };

  const currentLimit = PLATFORM_LIMITS[selectedPlatform] || 30;

  // Filter hashtags based on search and filters
  const getFilteredHashtags = (hashtags) => {
    return hashtags.filter(hashtag => {
      const matchesSearch = !searchQuery || 
        hashtag.tag.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesPopularity = filterOptions.popularity === 'all' || 
        (filterOptions.popularity === 'high' && hashtag.popularity >= 7) ||
        (filterOptions.popularity === 'medium' && hashtag.popularity >= 4 && hashtag.popularity < 7) ||
        (filterOptions.popularity === 'low' && hashtag.popularity < 4);
      
      const matchesCompetition = filterOptions.competition === 'all' || 
        hashtag.competition === filterOptions.competition;
      
      const matchesTrend = filterOptions.trend === 'all' || 
        hashtag.trend === filterOptions.trend;
      
      return matchesSearch && matchesPopularity && matchesCompetition && matchesTrend;
    });
  };

  // Toggle hashtag selection
  const toggleHashtag = (hashtag) => {
    setSelectedHashtags(prev => {
      const isSelected = prev.some(h => h.tag === hashtag.tag);
      if (isSelected) {
        return prev.filter(h => h.tag !== hashtag.tag);
      } else if (prev.length < currentLimit) {
        return [...prev, hashtag];
      }
      return prev;
    });
  };

  // Clear all selections
  const clearAllSelections = () => {
    setSelectedHashtags([]);
  };

  // Copy hashtags to clipboard
  const copyHashtags = () => {
    const hashtagString = selectedHashtags.map(h => '#' + h.tag).join(' ');
    navigator.clipboard.writeText(hashtagString);
  };

  // Insert hashtags into caption
  const insertHashtags = () => {
    const hashtagString = selectedHashtags.map(h => '#' + h.tag).join(' ');
    onHashtagSelect(hashtagString);
    onClose();
  };

  // Save hashtag set
  const saveHashtagSet = () => {
    const setName = prompt('Enter a name for this hashtag set:');
    if (setName && selectedHashtags.length > 0) {
      setSavedSets(prev => [...prev, {
        name: setName,
        hashtags: [...selectedHashtags],
        created: new Date().toLocaleDateString()
      }]);
    }
  };

  // Toggle category expansion
  const toggleCategory = (category) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  // AI Image Analysis with Real OpenAI and Enhanced Loading
  const analyzeImageWithAI = async (imageFile) => {
    if (!imageFile) return;
    
    setIsAnalyzing(true);
    setActiveTab('ai'); // Switch to AI tab
    setAnalysisProgress(0);
    
    try {
      // Stage 1: Processing Image
      setAnalysisStage('Processing image...');
      setAnalysisProgress(20);
      
      // Convert image to base64 (ready for real OpenAI integration)
      const base64Image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(imageFile);
      });
      
      // Stage 2: AI analyzing image...
      setAnalysisStage('AI analyzing image...');
      setAnalysisProgress(50);
      
      console.log('🤖 Analyzing with OpenAI Vision...');
      
      // Quick progress updates
      const progressInterval = setInterval(() => {
        setAnalysisProgress(prev => Math.min(prev + 8, 90));
      }, 400);
      
      // Real AI analysis
      const aiSuggestions = await analyzeImageForHashtags(
        base64Image, 
        selectedPlatform,
        ''
      );
      
      clearInterval(progressInterval);
      setAnalysisProgress(100);
      setAnalysisStage('Analysis complete!');
      setAiSuggestions(aiSuggestions);
      
    } catch (error) {
      console.error('Real AI analysis failed:', error);
      setAnalysisStage('❌ Analysis failed - Check setup');
      setAnalysisProgress(100);
      
      // Show error message to user instead of fallback
      setAiSuggestions([]);
      
      // Display helpful error message
      alert(`AI Analysis Failed: ${error.message}\n\nPlease:\n- Start Next.js server (npm run dev)\n- Check OpenAI API key\n- Verify internet connection`);
      
    } finally {
      setIsAnalyzing(false);
      // Clear stage after delay
      setTimeout(() => {
        setAnalysisStage('');
        setAnalysisProgress(0);
      }, 3000);
    }
  };

  // Handle image upload
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setUploadedImage(file);
      analyzeImageWithAI(file);
    }
  };

  // Get trend icon
  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'rising': return <ArrowUp size={14} className="text-green-500" />;
      case 'declining': return <ArrowDown size={14} className="text-red-500" />;
      default: return <Minus size={14} className="text-gray-400" />;
    }
  };

  // Get popularity color
  const getPopularityColor = (popularity) => {
    if (popularity >= 8) return 'text-green-500';
    if (popularity >= 6) return 'text-yellow-500';
    if (popularity >= 4) return 'text-orange-500';
    return 'text-red-500';
  };

  // Get competition color
  const getCompetitionColor = (competition) => {
    switch (competition) {
      case 'high': return 'text-red-500';
      case 'medium': return 'text-yellow-500';
      case 'low': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  // Render hashtag item with AI confidence
  const renderHashtagItem = (hashtag) => {
    const isSelected = selectedHashtags.some(h => h.tag === hashtag.tag);
    const canSelect = selectedHashtags.length < currentLimit || isSelected;
    const isAISuggestion = hashtag.aiConfidence !== undefined;

    return (
      <div 
        key={hashtag.tag}
        className={`group relative p-4 rounded-xl border transition-all cursor-pointer ${
          isSelected
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
            : isAISuggestion
              ? isDarkMode
                ? 'border-purple-600 bg-purple-900/20 hover:border-purple-500'
                : 'border-purple-300 bg-purple-50 hover:border-purple-400'
              : isDarkMode
                ? 'border-gray-700 bg-gray-800 hover:border-gray-600 hover:bg-gray-750'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
        } ${!canSelect ? 'opacity-50 cursor-not-allowed' : ''}`}
        onClick={() => canSelect && toggleHashtag(hashtag)}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Hash size={16} className={isAISuggestion ? 'text-purple-500' : 'text-blue-500'} />
            <span className={`font-medium ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              {hashtag.tag}
            </span>
            {isAISuggestion && (
              <div className="flex items-center gap-1">
                <Sparkles size={14} className="text-purple-500" />
                <span className="text-xs text-purple-600 font-medium">
                  {hashtag.aiConfidence}%
                </span>
              </div>
            )}
            {isSelected && <CheckCircle size={16} className="text-blue-500" />}
          </div>
          {getTrendIcon(hashtag.trend)}
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>Posts:</span>
            <span className={`ml-1 font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {hashtag.posts}
            </span>
          </div>
          <div>
            <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>Engagement:</span>
            <span className={`ml-1 font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {hashtag.engagement}
            </span>
          </div>
          <div>
            <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>Popularity:</span>
            <span className={`ml-1 font-medium ${getPopularityColor(hashtag.popularity)}`}>
              {hashtag.popularity}/10
            </span>
          </div>
          <div>
            <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>Competition:</span>
            <span className={`ml-1 font-medium ${getCompetitionColor(hashtag.competition)}`}>
              {hashtag.competition}
            </span>
          </div>
        </div>

        {/* Copy button - positioned absolutely */}
        <button
          className={`absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity ${
            isDarkMode 
              ? 'hover:bg-gray-700 text-gray-400 hover:text-white' 
              : 'hover:bg-gray-100 text-gray-500 hover:text-gray-700'
          }`}
          onClick={(e) => {
            e.stopPropagation();
            navigator.clipboard.writeText('#' + hashtag.tag);
          }}
        >
          <Copy size={14} />
        </button>
      </div>
    );
  };

  if (!isOpen) return null;

  console.log('HashtagResearchModal rendering, isOpen:', isOpen);

  return createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4" style={{ zIndex: 9999 }}>
      <div className={`w-full max-w-7xl h-[90vh] rounded-xl shadow-2xl flex flex-col ${
        isDarkMode ? 'bg-gray-900' : 'bg-white'
      }`}>
        <div className={`flex items-center justify-between p-6 border-b ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center gap-3">
            <Hash className="text-blue-500" size={24} />
            <h2 className={`text-xl font-bold ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              Hashtag Research
            </h2>
            <span className={`px-3 py-1 rounded-full text-sm ${
              isDarkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'
            }`}>
              {selectedPlatform}
            </span>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${
              isDarkMode 
                ? 'hover:bg-gray-800 text-gray-400 hover:text-white' 
                : 'hover:bg-gray-100 text-gray-500 hover:text-gray-700'
            }`}
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className={`w-80 border-r p-6 overflow-y-auto ${
            isDarkMode ? 'border-gray-700 bg-gray-850' : 'border-gray-200 bg-gray-50'
          }`}>
            <div className="mb-6">
              <div className="relative">
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search hashtags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border transition-colors ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>
            </div>

            <div className="space-y-2 mb-6">
              {[
                { id: 'ai', label: 'AI Suggest', icon: Sparkles },
                { id: 'trending', label: 'Trending', icon: TrendingUp },
                { id: 'categories', label: 'Categories', icon: Target },
                { id: 'location', label: 'Location', icon: MapPin },
                { id: 'saved', label: 'Saved Sets', icon: Bookmark }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left ${
                      activeTab === tab.id
                        ? 'bg-blue-500 text-white'
                        : isDarkMode
                          ? 'text-gray-300 hover:bg-gray-800'
                          : 'text-gray-700 hover:bg-white'
                    }`}
                  >
                    <Icon size={18} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-4">
              <h3 className={`font-semibold ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                Filters
              </h3>
              
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Popularity
                </label>
                <select
                  value={filterOptions.popularity}
                  onChange={(e) => setFilterOptions(prev => ({...prev, popularity: e.target.value}))}
                  className={`w-full p-2 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-700 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="all">All</option>
                  <option value="high">High (7+)</option>
                  <option value="medium">Medium (4-6)</option>
                  <option value="low">Low (&lt;4)</option>
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Competition
                </label>
                <select
                  value={filterOptions.competition}
                  onChange={(e) => setFilterOptions(prev => ({...prev, competition: e.target.value}))}
                  className={`w-full p-2 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-700 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="all">All</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Trend
                </label>
                <select
                  value={filterOptions.trend}
                  onChange={(e) => setFilterOptions(prev => ({...prev, trend: e.target.value}))}
                  className={`w-full p-2 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-700 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="all">All</option>
                  <option value="rising">Rising</option>
                  <option value="stable">Stable</option>
                  <option value="declining">Declining</option>
                </select>
              </div>

              <button
                onClick={() => setFilterOptions({popularity: 'all', competition: 'all', trend: 'all'})}
                className={`w-full flex items-center justify-center gap-2 p-2 rounded-lg transition-colors ${
                  isDarkMode 
                    ? 'text-gray-400 hover:bg-gray-800 hover:text-white' 
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                }`}
              >
                <RotateCcw size={16} />
                Reset Filters
              </button>
            </div>
          </div>

          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 p-6 overflow-y-auto">
              {activeTab === 'ai' && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className={`text-lg font-semibold mb-4 ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      🤖 AI-Powered Hashtag Suggestions
                    </h3>
                    
                    {!uploadedImage && !isAnalyzing && aiSuggestions.length === 0 && (
                      <div className={`border-2 border-dashed rounded-xl p-8 transition-colors ${
                        isDarkMode 
                          ? 'border-gray-600 hover:border-purple-500' 
                          : 'border-gray-300 hover:border-purple-400'
                      }`}>
                        <Upload size={48} className={`mx-auto mb-4 ${
                          isDarkMode ? 'text-gray-400' : 'text-gray-500'
                        }`} />
                        <p className={`text-lg font-medium mb-2 ${
                          isDarkMode ? 'text-white' : 'text-gray-900'
                        }`}>
                          Upload an image for AI analysis
                        </p>
                        <p className={`text-sm mb-4 ${
                          isDarkMode ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          OpenAI Vision will analyze your image and suggest personalized hashtags
                        </p>
                        <label className="inline-block px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-xl cursor-pointer transition-colors font-medium">
                          <Upload size={20} className="inline mr-2" />
                          Choose Image
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    )}
                    
                    {isAnalyzing && (
                      <div className={`p-8 rounded-xl ${
                        isDarkMode ? 'bg-gray-800' : 'bg-gray-50'
                      }`}>
                        <div className="text-center">
                          <Loader2 size={64} className="mx-auto mb-6 text-purple-500 animate-spin" />
                          
                          <p className={`text-xl font-bold mb-3 ${
                            isDarkMode ? 'text-white' : 'text-gray-900'
                          }`}>
                            🧠 AI Vision Analysis
                          </p>
                          
                          <p className={`text-lg mb-6 ${
                            isDarkMode ? 'text-purple-300' : 'text-purple-600'
                          }`}>
                            {analysisStage || 'Starting analysis...'}
                          </p>
                          
                          {/* Progress Bar */}
                          <div className={`w-full max-w-md mx-auto mb-4 bg-gray-300 rounded-full h-3 ${
                            isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                          }`}>
                            <div 
                              className="bg-gradient-to-r from-purple-500 to-blue-500 h-3 rounded-full transition-all duration-500 ease-out"
                              style={{ width: `${analysisProgress}%` }}
                            ></div>
                          </div>
                          
                          <p className={`text-sm ${
                            isDarkMode ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            {analysisProgress}% Complete
                          </p>
                          
                          {/* Comprehensive analysis loading messages */}
                          <div className={`mt-4 text-sm font-medium ${
                            isDarkMode ? 'text-purple-300' : 'text-purple-600'
                          }`}>
                            {analysisProgress < 20 && '📷 Processing your image...'}
                            {analysisProgress >= 20 && analysisProgress < 40 && '🔍 Analyzing visual elements...'}
                            {analysisProgress >= 40 && analysisProgress < 60 && '🤖 AI examining composition & style...'}
                            {analysisProgress >= 60 && analysisProgress < 80 && '🎯 Generating strategic hashtags...'}
                            {analysisProgress >= 80 && analysisProgress < 95 && '✨ Optimizing for maximum reach...'}
                            {analysisProgress >= 95 && '🎉 Analysis complete!'}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {aiSuggestions.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <h4 className={`font-semibold ${
                            isDarkMode ? 'text-white' : 'text-gray-900'
                          }`}>
                            AI Suggestions
                          </h4>
                          <div className="flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full text-sm font-medium">
                            ✅ Analysis Complete
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            // Add all AI suggestions to selected
                            const newSelections = aiSuggestions.filter(suggestion => 
                              !selectedHashtags.some(selected => selected.tag === suggestion.tag) &&
                              selectedHashtags.length + aiSuggestions.indexOf(suggestion) < currentLimit
                            );
                            setSelectedHashtags(prev => [...prev, ...newSelections]);
                          }}
                          className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          Add All AI Suggestions
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {getFilteredHashtags(aiSuggestions).map(renderHashtagItem)}
                      </div>
                      
                      <div className="mt-6 pt-4 border-t">
                        <label className={`inline-block px-4 py-2 border rounded-lg cursor-pointer transition-colors ${
                          isDarkMode 
                            ? 'border-gray-600 text-gray-300 hover:bg-gray-700' 
                            : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}>
                          <Upload size={16} className="inline mr-2" />
                          Analyze Another Image
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {activeTab === 'trending' && (
                <div className="space-y-4">
                  <h3 className={`text-lg font-semibold ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Trending Hashtags
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {getFilteredHashtags(HASHTAG_DATA.trending).map(renderHashtagItem)}
                  </div>
                </div>
              )}

              {activeTab === 'categories' && (
                <div className="space-y-4">
                  <h3 className={`text-lg font-semibold ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Categories
                  </h3>
                  {Object.entries(HASHTAG_DATA.categories).map(([category, hashtags]) => (
                    <div key={category} className={`border rounded-xl ${
                      isDarkMode ? 'border-gray-700' : 'border-gray-200'
                    }`}>
                      <button
                        onClick={() => toggleCategory(category)}
                        className={`w-full flex items-center justify-between p-4 text-left ${
                          isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'
                        }`}
                      >
                        <span className={`font-medium capitalize ${
                          isDarkMode ? 'text-white' : 'text-gray-900'
                        }`}>
                          {category}
                        </span>
                        {expandedCategories[category] ? 
                          <ChevronDown size={20} /> : 
                          <ChevronRight size={20} />
                        }
                      </button>
                      {expandedCategories[category] && (
                        <div className="p-4 pt-0">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {getFilteredHashtags(hashtags).map(renderHashtagItem)}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'location' && (
                <div className="space-y-4">
                  <h3 className={`text-lg font-semibold ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Location Hashtags
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {getFilteredHashtags(HASHTAG_DATA.location).map(renderHashtagItem)}
                  </div>
                </div>
              )}



              {activeTab === 'saved' && (
                <div className="space-y-4">
                  <h3 className={`text-lg font-semibold ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Saved Hashtag Sets
                  </h3>
                  {savedSets.length === 0 ? (
                    <div className={`text-center py-12 ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      <Bookmark size={48} className="mx-auto mb-4 opacity-50" />
                      <p>No saved hashtag sets yet.</p>
                      <p className="text-sm mt-2">Select hashtags and save them as a set for quick reuse.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {savedSets.map((set, index) => (
                        <div key={index} className={`p-4 rounded-xl border ${
                          isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
                        }`}>
                          <div className="flex items-center justify-between mb-2">
                            <h4 className={`font-medium ${
                              isDarkMode ? 'text-white' : 'text-gray-900'
                            }`}>
                              {set.name}
                            </h4>
                            <span className={`text-sm ${
                              isDarkMode ? 'text-gray-400' : 'text-gray-500'
                            }`}>
                              {set.created}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {set.hashtags.slice(0, 5).map((hashtag) => (
                              <span key={hashtag.tag} className={`px-2 py-1 rounded text-sm ${
                                isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                              }`}>
                                #{hashtag.tag}
                              </span>
                            ))}
                            {set.hashtags.length > 5 && (
                              <span className={`px-2 py-1 rounded text-sm ${
                                isDarkMode ? 'text-gray-400' : 'text-gray-500'
                              }`}>
                                +{set.hashtags.length - 5} more
                              </span>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                const hashtagString = set.hashtags.map(h => '#' + h.tag).join(' ');
                                navigator.clipboard.writeText(hashtagString);
                              }}
                              className={`px-3 py-1 rounded text-sm transition-colors ${
                                isDarkMode 
                                  ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                              }`}
                            >
                              Copy
                            </button>
                            <button
                              onClick={() => setSelectedHashtags(set.hashtags)}
                              className="px-3 py-1 rounded text-sm bg-blue-500 hover:bg-blue-600 text-white transition-colors"
                            >
                              Load Set
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className={`w-80 border-l p-6 overflow-y-auto ${
            isDarkMode ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Selected Hashtags
              </h3>
              <span className={`text-sm ${
                selectedHashtags.length >= currentLimit ? 'text-red-500' : isDarkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {selectedHashtags.length}/{currentLimit}
              </span>
            </div>

            {selectedHashtags.length === 0 ? (
              <div className={`text-center py-8 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                <Hash size={48} className="mx-auto mb-4 opacity-50" />
                <p>No hashtags selected</p>
                <p className="text-sm mt-2">Click hashtags to add them here</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  {selectedHashtags.map((hashtag) => (
                    <div key={hashtag.tag} className={`flex items-center justify-between p-3 rounded-lg ${
                      isDarkMode ? 'bg-gray-800' : 'bg-white'
                    }`}>
                      <div className="flex items-center gap-2">
                        <Hash size={14} className="text-blue-500" />
                        <span className={`text-sm font-medium ${
                          isDarkMode ? 'text-white' : 'text-gray-900'
                        }`}>
                          {hashtag.tag}
                        </span>
                      </div>
                      <button
                        onClick={() => toggleHashtag(hashtag)}
                        className={`p-1 rounded transition-colors ${
                          isDarkMode 
                            ? 'hover:bg-gray-700 text-gray-400 hover:text-white' 
                            : 'hover:bg-gray-100 text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <div>
                  <h4 className={`text-sm font-medium mb-2 ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Preview
                  </h4>
                  <div className={`p-3 rounded-lg text-sm ${
                    isDarkMode ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700'
                  }`}>
                    {selectedHashtags.map(h => '#' + h.tag).join(' ')}
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={clearAllSelections}
                    className={`w-full flex items-center justify-center gap-2 p-3 border rounded-xl transition-colors ${
                      isDarkMode 
                        ? 'border-gray-600 text-gray-300 hover:bg-gray-700' 
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <X size={20} />
                    Clear All
                  </button>
                  
                  <button
                    onClick={copyHashtags}
                    className={`w-full flex items-center justify-center gap-2 p-3 border rounded-xl transition-colors ${
                      isDarkMode 
                        ? 'border-gray-600 text-gray-300 hover:bg-gray-700' 
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Copy size={20} />
                    Copy to Clipboard
                  </button>
                  
                  <button
                    onClick={insertHashtags}
                    className="w-full flex items-center justify-center gap-2 p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors font-semibold"
                  >
                    <Plus size={20} />
                    Insert into Caption
                  </button>
                  
                  <button
                    onClick={saveHashtagSet}
                    className={`w-full flex items-center justify-center gap-2 p-3 border rounded-xl transition-colors ${
                      isDarkMode 
                        ? 'border-gray-600 text-gray-300 hover:bg-gray-700' 
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Save size={20} />
                    Save as Set
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

HashtagResearchModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onHashtagSelect: PropTypes.func.isRequired,
  selectedPlatform: PropTypes.string,
  isDarkMode: PropTypes.bool
};

export default HashtagResearchModal;