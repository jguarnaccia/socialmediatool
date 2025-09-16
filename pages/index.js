import React, { useState, useEffect } from "react";
import Head from "next/head";
import SocialMediaScheduler from '../components/SocialMediaScheduler';
import {
  Search,
  BarChart3,
  Users,
  Heart,
  Eye,
  Clock,
  Star,
  Target,
  Lightbulb,
  FileText,
  Sparkles,
  RefreshCw,
  AlertCircle,
  X,
  ExternalLink,
  ThumbsUp,
  TrendingUp,
  Zap,
  ChevronRight,
  Download,
  Moon,
  Sun,
  Activity,
  Calendar,
  Award,
  ArrowUp,
  ArrowDown,
  Menu,
  ChevronLeft,
  Home,
  Cpu,
  Copy,
  Instagram,
  Send,
  Clock4,
  Settings,
  CheckCircle,
  AlertTriangle,
  Plus,
  Play,
  Globe,
  Youtube,
  Twitter,
  Trash2
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const SocialContentAnalyzer = () => {
  const [activeTab, setActiveTab] = useState("analyze");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileUrl, setProfileUrl] = useState("");
  const [analyzingProfile, setAnalyzingProfile] = useState(false);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [contentIdeas, setContentIdeas] = useState([]);
  const [generatingIdeas, setGeneratingIdeas] = useState(false);
  const [scriptTemplate, setScriptTemplate] = useState("");
  const [loadingStage, setLoadingStage] = useState("");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [showSetup, setShowSetup] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [performanceData, setPerformanceData] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');
  
  // Visual Style Library State - v1.7.0
  const [colorPalettes, setColorPalettes] = useState([]);
  const [generatingPalettes, setGeneratingPalettes] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [brandKit, setBrandKit] = useState(null);
  const [stylePreferences, setStylePreferences] = useState({
    mood: 'modern',
    industry: 'general',
    colorCount: 5
  });

  // Social Media Scheduler State - v1.8.0
  const [connectedAccounts, setConnectedAccounts] = useState([]);
  const [scheduledPosts, setScheduledPosts] = useState([]);
  const [scheduleCalendar, setScheduleCalendar] = useState(new Date());
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [postContent, setPostContent] = useState('');
  const [selectedDateTime, setSelectedDateTime] = useState(null);
  const [schedulingPost, setSchedulingPost] = useState(false);

  // Sidebar Navigation Structure - v1.8.0 with Social Media Scheduler
  const sidebarNavigation = {
    'Content Management': [
      { id: 'scheduler', label: 'Content Scheduler', icon: Calendar, description: 'Schedule & manage social media posts' }
    ],
    'Viral Content Generator': [
      { id: 'viral-hooks', label: 'Viral Hook Generator', icon: Zap, description: 'Generate viral hooks' },
      { id: 'ideas', label: 'Content Ideas', icon: Lightbulb, description: 'AI-generated content ideas' },
      { id: 'scripts', label: 'Script Creator', icon: FileText, description: 'Enhanced script templates' },
      { id: 'style-library', label: 'Style Library', icon: Sparkles, description: 'Visual style templates & branding' }
    ],
    'Creator Analysis & Mimicry Tool': [
      { id: 'analyze', label: 'Profile Analysis', icon: BarChart3, description: 'Deep creator analysis' },
      { id: 'analytics', label: 'Performance Analytics', icon: Activity, description: 'Data visualization' },
      { id: 'mimic', label: 'Mimicry Strategy', icon: Target, description: 'Success replication' }
    ]
  };

// CSV Export function
  const exportToCSV = () => {
    if (!performanceData) return;
    
    const csvData = performanceData.performanceOverTime.map(item => ({
      Date: item.date,
      'Views (K)': item.views,
      'Likes (K)': item.likes,
      'Engagement %': item.engagement
    }));
    
    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'performance-analytics.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

// PDF Export function
  const exportToPDF = async () => {
    if (!performanceData) return;
    
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    
    // Purple branding
    doc.setFillColor(147, 51, 234); // Purple color
    doc.rect(0, 0, 210, 30, 'F');
    
    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text('Performance Analytics Report', 20, 20);
    
    // Reset text color
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    
    // Add metrics
    doc.text('Key Metrics:', 20, 50);
    doc.text(`Average Views: ${(performanceData.metrics.avgViews / 1000).toFixed(1)}K`, 20, 65);
    doc.text(`Average Engagement: ${performanceData.metrics.avgEngagement}%`, 20, 75);
    doc.text(`Total Views: ${(performanceData.metrics.totalViews / 1000000).toFixed(1)}M`, 20, 85);
    doc.text(`Growth Trend: ${performanceData.metrics.growthTrend}%`, 20, 95);
    
    // Add data table
    doc.text('Recent Performance:', 20, 115);
    let yPos = 130;
    performanceData.performanceOverTime.slice(-5).forEach((item, index) => {
      doc.text(`${item.date}: ${item.views}K views, ${item.engagement}% engagement`, 20, yPos);
      yPos += 10;
    });
    
    doc.save('performance-report.pdf');
  };

  // Chart colors for dark/light mode
  const chartColors = {
    primary: darkMode ? '#8b5cf6' : '#7c3aed',
    secondary: darkMode ? '#ec4899' : '#db2777',
    accent: darkMode ? '#06b6d4' : '#0891b2',
    success: darkMode ? '#10b981' : '#059669',
    warning: darkMode ? '#f59e0b' : '#d97706',
    background: darkMode ? '#374151' : '#ffffff',
    text: darkMode ? '#f9fafb' : '#1f2937'
  };

  // Dark mode persistence and initialization
  useEffect(() => {
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme) {
      setDarkMode(JSON.parse(savedTheme));
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setDarkMode(prefersDark);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  // Process performance analytics from analysis results
  const processPerformanceData = (analysisResults) => {
    if (!analysisResults?.videos) return null;

    const videos = analysisResults.videos.slice(0, 10); // Last 10 videos
    const totalVideosAnalyzed = analysisResults.videosAnalyzed || analysisResults.videos.length;
    
    // Performance over time data
    const performanceOverTime = videos.map((video, index) => ({
      video: `Video ${index + 1}`,
      views: Math.floor(video.views / 1000), // Convert to K
      likes: Math.floor(video.likes / 1000),
      comments: Math.floor((video.comments || 0) / 10), // Scale down for visibility
      engagement: parseFloat(((video.likes / Math.max(video.views, 1)) * 100).toFixed(1)),
      date: new Date(video.createTime || Date.now() - (86400000 * index)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    })).reverse();

    // Content type performance
    const contentTypes = videos.reduce((acc, video) => {
      const type = video.contentType || (video.title.includes('tutorial') ? 'Tutorial' : 
                   video.title.includes('review') ? 'Review' : 
                   video.title.includes('tip') ? 'Tips' : 
                   video.title.includes('behind') ? 'Behind Scenes' : 'General');
      
      if (!acc[type]) acc[type] = { type, totalViews: 0, totalLikes: 0, count: 0 };
      acc[type].totalViews += video.views;
      acc[type].totalLikes += video.likes;
      acc[type].count += 1;
      return acc;
    }, {});

    const contentTypeData = Object.values(contentTypes).map(ct => ({
      name: ct.type,
      views: Math.floor(ct.totalViews / ct.count / 1000), // Average views in K
      engagement: parseFloat(((ct.totalLikes / ct.totalViews) * 100).toFixed(1)),
      count: ct.count
    }));

    // Engagement distribution
    const engagementData = [
      { name: 'Likes', value: videos.reduce((sum, v) => sum + v.likes, 0), color: chartColors.primary },
      { name: 'Comments', value: videos.reduce((sum, v) => sum + (v.comments || 0), 0), color: chartColors.secondary },
      { name: 'Shares', value: videos.reduce((sum, v) => sum + (v.shares || 0), 0), color: chartColors.accent }
    ];

    // Peak performance metrics
    const bestVideo = videos.reduce((best, current) => current.views > best.views ? current : best, videos[0]);
    const avgViews = Math.floor(videos.reduce((sum, v) => sum + v.views, 0) / videos.length);
    const avgEngagement = parseFloat((videos.reduce((sum, v) => sum + ((v.likes / Math.max(v.views, 1)) * 100), 0) / videos.length).toFixed(1));
    const totalViews = videos.reduce((sum, v) => sum + v.views, 0);
    const growthTrend = videos.length > 1 ? 
      ((videos[0].views - videos[videos.length - 1].views) / videos[videos.length - 1].views * 100) : 0;

    return {
      performanceOverTime,
      contentTypeData,
      engagementData,
      metrics: {
        bestVideo,
        avgViews,
        avgEngagement,
        totalViews,
        growthTrend: parseFloat(growthTrend.toFixed(1)),
        videosAnalyzed: totalVideosAnalyzed
      }
    };
  };

  // Generate analytics when analysis results change
  useEffect(() => {
    if (analysisResults) {
      setAnalyticsLoading(true);
      setTimeout(() => {
        const analytics = processPerformanceData(analysisResults);
        setPerformanceData(analytics);
        setAnalyticsLoading(false);
      }, 500);
    }
  }, [analysisResults]);

  const simulateLoadingProgress = async () => {
    const stages = [
      { text: "🔍 Finding creator profile...", progress: 15, duration: 600 },
      { text: "📊 Analyzing content patterns...", progress: 35, duration: 500 },
      { text: "🎯 Extracting viral hooks...", progress: 55, duration: 400 },
      { text: "💡 Generating mimicry strategy...", progress: 75, duration: 400 },
      { text: "✨ Finalizing insights...", progress: 90, duration: 300 }
    ];

    for (let i = 0; i < stages.length; i++) {
      setLoadingStage(stages[i].text);
      setLoadingProgress(stages[i].progress);
      await new Promise(resolve => setTimeout(resolve, stages[i].duration));
    }
  };

  const analyzeProfile = async () => {
    if (!profileUrl.trim()) return;
    
    setAnalyzingProfile(true);
    setLoadingProgress(0);
    setLoadingStage("🚀 Starting analysis...");
    
    try {
      const username = profileUrl.replace('@', '').split('/').pop().split('?')[0];
      
      // Start both the API call and progress simulation together
      const [apiResponse] = await Promise.all([
        fetch('/api/analyze-tiktok', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username }),
        }),
        simulateLoadingProgress()
      ]);
      
      if (apiResponse.ok) {
        const data = await apiResponse.json();
        setAnalysisResults(data);
        
        // Quick final stage updates
        setLoadingStage("🎉 Analysis complete!");
        setLoadingProgress(100);
        console.log('🎯 Analysis Results:', data);
        
        // Brief pause to show completion
        setTimeout(() => {
          setLoadingStage("");
          setLoadingProgress(0);
        }, 800);
      } else {
        setLoadingStage("❌ Analysis failed");
        console.error('Analysis failed');
      }
    } catch (error) {
      setLoadingStage("❌ Error occurred");
      console.error('Error:', error);
    } finally {
      setTimeout(() => {
        setAnalyzingProfile(false);
        setLoadingStage("");
        setLoadingProgress(0);
      }, 1200);
    }
  };

  const generateContentIdeas = async () => {
    if (!analysisResults) return;
    setGeneratingIdeas(true);
    
    // Enhanced loading stages with more detail
    setLoadingStage("🧠 Analyzing creator's content DNA...");
    setLoadingProgress(15);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    setLoadingStage("🎯 Identifying viral patterns...");
    setLoadingProgress(35);
    
    await new Promise(resolve => setTimeout(resolve, 400));
    setLoadingStage("💡 Generating intelligent ideas...");
    setLoadingProgress(60);
    
    await new Promise(resolve => setTimeout(resolve, 400));
    setLoadingStage("📊 Calculating success predictions...");
    setLoadingProgress(80);
    
    await new Promise(resolve => setTimeout(resolve, 300));
    setLoadingStage("✨ Finalizing personalized strategies...");
    setLoadingProgress(95);
    
    // Extract intelligent data from analysis results
    const themes = analysisResults.themes || ["lifestyle", "entertainment"];
    const hooks = analysisResults.viralHookPatterns?.theirTopHooks || [
      "You won't believe this transformation...",
      "This changed everything...",
      "POV: You discover..."
    ];
    const topContent = analysisResults.topContent || [];
    const avgViews = analysisResults.profile?.avgViews || "150K";
    const engagement = analysisResults.profile?.engagement || "5.2%";
    
    // Calculate base performance metrics for predictions with realistic scaling
    const baseViews = parseInt(String(avgViews || '150K').replace(/[K,]/g, '')) * 1000 || 150000;
    const baseEngagement = parseFloat(String(engagement || '5.2%').replace('%', '')) || 5.2;
    
    // Cap base views to realistic maximums to prevent inflated estimates
    const cappedBaseViews = Math.min(baseViews, 1000000); // Cap at 1M max
    
    // Determine creator tier for realistic projections
    const followerCount = analysisResults.profile?.followers || '100K';
    const followerString = String(followerCount);
    
    // More robust parsing
    let followers = 100000; // default
    try {
      if (followerString.includes('M')) {
        followers = parseFloat(followerString.replace(/[^0-9.]/g, '')) * 1000000;
      } else if (followerString.includes('K')) {
        followers = parseFloat(followerString.replace(/[^0-9.]/g, '')) * 1000;
      } else {
        followers = parseInt(followerString.replace(/[^0-9]/g, '')) || 100000;
      }
    } catch (e) {
      followers = 100000;
    }
    
    let viewMultiplier = 1;
    let creatorTier = 'Medium';
    
    if (followers < 50000) {
      // Small Creator: 500-5K views typically
      viewMultiplier = 0.01; // Scale down significantly
      creatorTier = 'Small';
    } else if (followers < 500000) {
      // Medium Creator: 5K-50K views typically  
      viewMultiplier = 0.1; // Scale down moderately
      creatorTier = 'Medium';
    } else {
      // Large Creator: 50K-500K+ views
      viewMultiplier = 0.5; // Scale down slightly
      creatorTier = 'Large';
    }
    
    // Apply realistic scaling to base views
    const scaledBaseViews = Math.max(1000, cappedBaseViews * viewMultiplier);
    
    // Intelligent idea generation with 6 different categories
    const ideas = [
      {
        id: 1,
        category: "Viral Replication",
        title: `${themes[0]} Transformation Challenge`,
        description: `Replicate their most successful transformation format but with your unique spin`,
        hook: hooks[0] || "You won't believe this transformation...",
        format: "Before/After Transformation",
        confidence: "High",
        reasoning: `Based on their top performing content, transformation videos average ${Math.floor(scaledBaseViews * 1.3 / 1000)}K views with ${(baseEngagement * 1.2).toFixed(1)}% engagement (${creatorTier} creator tier)`,
        estimatedViews: `${Math.floor(scaledBaseViews * 1.2 / 1000)}-${Math.floor(scaledBaseViews * 1.8 / 1000)}K`,
        difficulty: "Medium",
        successFactors: ["Proven format", "High shareability", "Clear visual impact"],
        timeToCreate: "2-3 hours",
        bestPosting: "Tuesday-Thursday 6-8 PM"
      },
      {
        id: 2,
        category: "Trend Leverage",
        title: `Trending ${themes[1]} Hack`,
        description: `Jump on current trends in ${themes[1]} but with their signature style approach`,
        hook: hooks[1] || "This hack is going viral...",
        format: "Trend + Personal Twist",
        confidence: "High",
        reasoning: `Trend-jacking in ${themes[1]} niche currently performing 40% above average, with potential for ${Math.floor(scaledBaseViews * 1.5 / 1000)}K+ views (${creatorTier} creator tier)`,
        estimatedViews: `${Math.floor(scaledBaseViews * 1.1 / 1000)}-${Math.floor(scaledBaseViews * 2.2 / 1000)}K`,
        difficulty: "Easy",
        successFactors: ["Trending topic", "Quick creation", "High discoverability"],
        timeToCreate: "30-60 minutes",
        bestPosting: "Within 24 hours of trend peak"
      },
      {
        id: 3,
        category: "Personal Brand",
        title: `Your ${themes[0]} Journey Story`,
        description: `Share your personal story in ${themes[0]} using their storytelling patterns`,
        hook: hooks[2] || "The moment I realized...",
        format: "Personal Story Arc",
        confidence: "Medium",
        reasoning: `Personal stories in this niche build strong connections, averaging ${(baseEngagement * 1.1).toFixed(1)}% engagement and loyal follower growth`,
        estimatedViews: `${Math.floor(scaledBaseViews * 0.8 / 1000)}-${Math.floor(scaledBaseViews * 1.4 / 1000)}K`,
        difficulty: "Easy",
        successFactors: ["Authentic content", "Emotional connection", "Relatability"],
        timeToCreate: "1-2 hours",
        bestPosting: "Sunday evening for reflection content"
      },
      {
        id: 4,
        category: "Educational Value",
        title: `${themes[0]} Mistake Everyone Makes`,
        description: `Teach valuable lessons using their educational content framework`,
        hook: "Stop making this mistake...",
        format: "Problem + Solution",
        confidence: "High",
        reasoning: `Educational content has 85% save rate and builds authority, with strong potential for ${Math.floor(scaledBaseViews * 1.1 / 1000)}K+ views (${creatorTier} creator tier)`,
        estimatedViews: `${Math.floor(scaledBaseViews * 0.9 / 1000)}-${Math.floor(scaledBaseViews * 1.6 / 1000)}K`,
        difficulty: "Medium",
        successFactors: ["High value", "Saves/shares", "Authority building"],
        timeToCreate: "2-4 hours",
        bestPosting: "Monday morning for educational content"
      },
      {
        id: 5,
        category: "Controversy Hook",
        title: `Unpopular ${themes[1]} Opinion`,
        description: `Share a controversial but valuable perspective using their debate-sparking approach`,
        hook: "Unpopular opinion but...",
        format: "Hot Take + Evidence",
        confidence: "Medium",
        reasoning: `Controversial content drives comments and engagement, but requires careful execution. Potential for ${Math.floor(scaledBaseViews * 1.3 / 1000)}K+ views (${creatorTier} creator tier)`,
        estimatedViews: `${Math.floor(scaledBaseViews * 0.7 / 1000)}-${Math.floor(scaledBaseViews * 2.0 / 1000)}K`,
        difficulty: "Hard",
        successFactors: ["High engagement", "Viral potential", "Debate generation"],
        timeToCreate: "3-5 hours",
        bestPosting: "Wednesday-Friday for maximum engagement"
      },
      {
        id: 6,
        category: "Behind Scenes",
        title: `Real ${themes[0]} Creator Life`,
        description: `Show the reality behind creating ${themes[0]} content, inspired by their authentic moments`,
        hook: "What they don't show you...",
        format: "Reality Check",
        confidence: "Medium",
        reasoning: `Behind-scenes content builds trust and humanizes your brand, averaging ${(baseEngagement * 0.9).toFixed(1)}% engagement with high loyalty impact`,
        estimatedViews: `${Math.floor(scaledBaseViews * 0.6 / 1000)}-${Math.floor(scaledBaseViews * 1.2 / 1000)}K`,
        difficulty: "Easy",
        successFactors: ["Authenticity", "Trust building", "Relatability"],
        timeToCreate: "1 hour",
        bestPosting: "Friday evening for casual content"
      }
    ];

    await new Promise(resolve => setTimeout(resolve, 200));
    setLoadingProgress(100);
    setLoadingStage("🎉 6 intelligent ideas generated!");
    
    setTimeout(() => {
      setContentIdeas(ideas);
      setGeneratingIdeas(false);
      setLoadingStage("");
      setLoadingProgress(0);
    }, 500);
  };

  const generateScript = (idea) => {
    const script = `HOOK (0-3s): "${idea.hook}"
SETUP (3-8s): "Today I'm showing you..."
MAIN CONTENT (8-25s): [Your main content here]
CALL TO ACTION (25-30s): "Follow for more!"`;
    setScriptTemplate(script);
  };

  // Copy to clipboard function
  const copyToClipboard = async (text, type = 'text') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(`${type} copied!`);
      setTimeout(() => setCopySuccess(''), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
      setCopySuccess('Copy failed');
      setTimeout(() => setCopySuccess(''), 2000);
    }
  };

  // Visual Style Library Functions - v1.7.0
  const generateColorPalettes = async () => {
    setGeneratingPalettes(true);
    setLoadingStage('🎨 Analyzing creator\'s visual style...');
    setLoadingProgress(20);
    
    await new Promise(resolve => setTimeout(resolve, 800));
    setLoadingStage('🌈 Generating color palettes...');
    setLoadingProgress(60);
    
    await new Promise(resolve => setTimeout(resolve, 600));
    setLoadingStage('✨ Creating brand-consistent schemes...');
    setLoadingProgress(90);
    
    // Dynamic palette generation based on user preferences
    const { mood, industry, colorCount } = stylePreferences;
    
    // Color schemes based on mood
    const moodColors = {
      modern: {
        primary: ['#667EEA', '#764BA2', '#F093FB', '#F5576C', '#4FACFE'],
        secondary: ['#667EEA', '#764BA2', '#667EEA', '#F5576C', '#4FACFE'],
        accents: ['#667EEA', '#764BA2', '#F093FB']
      },
      minimal: {
        primary: ['#2D3748', '#4A5568', '#718096', '#A0AEC0', '#E2E8F0'],
        secondary: ['#1A202C', '#2D3748', '#4A5568', '#718096', '#CBD5E0'],
        accents: ['#2D3748', '#4A5568', '#718096']
      },
      energetic: {
        primary: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'],
        secondary: ['#FF3838', '#00CEC9', '#0984E3', '#00B894', '#FDCB6E'],
        accents: ['#E17055', '#A29BFE', '#FD79A8']
      },
      professional: {
        primary: ['#2C5AA0', '#1B4F72', '#154360', '#0E6251', '#186A3B'],
        secondary: ['#3498DB', '#5DADE2', '#48C9B0', '#58D68D', '#F7DC6F'],
        accents: ['#2874A6', '#229954', '#D35400']
      },
      playful: {
        primary: ['#FFB74D', '#FF8A65', '#F06292', '#BA68C8', '#64B5F6'],
        secondary: ['#FFA726', '#FF7043', '#EC407A', '#AB47BC', '#42A5F5'],
        accents: ['#FF9800', '#E91E63', '#9C27B0']
      }
    };
    
    // Industry-specific color adjustments
    const industryAdjustments = {
      lifestyle: {
        warm: ['#E8B4B8', '#F4A6A0', '#F9C2C2', '#E6A8A8', '#F2B8B8'],
        cool: ['#B8E8E1', '#A0F4E8', '#C2F9F2', '#A8E6E0', '#B8F2ED']
      },
      business: {
        primary: ['#1565C0', '#283593', '#4527A0', '#6A1B9A', '#AD1457'],
        accent: ['#1976D2', '#3F51B5', '#673AB7', '#9C27B0', '#E91E63']
      },
      fitness: {
        energy: ['#FF5722', '#FF9800', '#FFC107', '#8BC34A', '#4CAF50'],
        power: ['#D32F2F', '#F57C00', '#689F38', '#388E3C', '#1976D2']
      },
      food: {
        warm: ['#D84315', '#F57C00', '#FBC02D', '#689F38', '#388E3C'],
        fresh: ['#43A047', '#66BB6A', '#81C784', '#A5D6A7', '#C8E6C9']
      },
      fashion: {
        chic: ['#212121', '#424242', '#616161', '#9E9E9E', '#BDBDBD'],
        bold: ['#E91E63', '#9C27B0', '#673AB7', '#3F51B5', '#2196F3']
      },
      tech: {
        modern: ['#263238', '#37474F', '#455A64', '#546E7A', '#607D8B'],
        vibrant: ['#00BCD4', '#009688', '#4CAF50', '#8BC34A', '#CDDC39']
      }
    };
    
    // Generate palettes based on selections
    const generateDynamicPalette = (baseName, baseColors, mood, description) => {
      const selectedColors = baseColors.slice(0, colorCount);
      
      // Add industry-specific modifications
      if (industry !== 'general' && industryAdjustments[industry]) {
        const industryColors = Object.values(industryAdjustments[industry])[0];
        if (industryColors) {
          selectedColors[selectedColors.length - 1] = industryColors[0];
        }
      }
      
      return {
        name: `${baseName} (${mood} • ${industry})`,
        description: `${description} - Optimized for ${industry} industry`,
        colors: selectedColors,
        mood: mood,
        usage: `Perfect for ${industry} content with ${mood} aesthetic`
      };
    };
    
    // Base palettes using selected mood colors
    const selectedMoodColors = moodColors[mood] || moodColors.modern;
    
    const basePalettes = [
      generateDynamicPalette(
        'Primary Brand',
        selectedMoodColors.primary,
        mood,
        'Your main brand identity'
      ),
      generateDynamicPalette(
        'Secondary Accent',
        selectedMoodColors.secondary,
        mood,
        'Supporting brand elements'
      ),
      generateDynamicPalette(
        'Content Highlight',
        selectedMoodColors.accents.concat(selectedMoodColors.primary),
        mood,
        'Attention-grabbing elements'
      )
    ];
    
    // Add industry-specific palettes
    if (industry !== 'general' && industryAdjustments[industry]) {
      Object.entries(industryAdjustments[industry]).forEach(([name, colors]) => {
        basePalettes.push(generateDynamicPalette(
          `${industry} ${name}`,
          colors,
          mood,
          `Specialized for ${industry} industry`
        ));
      });
    }
    
    // Add creator-based palette if analysis exists
    if (analysisResults) {
      const themes = analysisResults.themes || [];
      const creatorColors = mood === 'energetic' ? 
        ['#8B5CF6', '#EC4899', '#06B6D4', '#10B981', '#F59E0B'].slice(0, colorCount) :
        mood === 'minimal' ?
        ['#374151', '#6B7280', '#9CA3AF', '#D1D5DB', '#F3F4F6'].slice(0, colorCount) :
        mood === 'professional' ?
        ['#1E40AF', '#1E3A8A', '#075985', '#0F766E', '#166534'].slice(0, colorCount) :
        ['#6366F1', '#8B5CF6', '#EC4899', '#14B8A6', '#F59E0B'].slice(0, colorCount);
        
      const personalizedPalette = {
        name: `${themes[0] || 'Creator'} Signature (${mood})`,
        description: `Based on analyzed ${themes[0] || 'creator'} content with ${mood} mood`,
        colors: creatorColors,
        mood: 'personalized',
        usage: `Optimized for ${themes[0] || 'your'} content in ${industry} niche`
      };
      basePalettes.unshift(personalizedPalette);
    }
    
    // Add trending palette based on current preferences
    const trendingColors = {
      modern: ['#667EEA', '#764BA2', '#F093FB', '#F5576C', '#4FACFE'],
      minimal: ['#F7FAFC', '#EDF2F7', '#E2E8F0', '#CBD5E0', '#A0AEC0'],
      energetic: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'],
      professional: ['#2C5AA0', '#1B4F72', '#154360', '#0E6251', '#186A3B'],
      playful: ['#FFB74D', '#FF8A65', '#F06292', '#BA68C8', '#64B5F6']
    };
    
    basePalettes.push({
      name: `Trending ${mood} (${new Date().getFullYear()})`,
      description: `Current ${mood} trends for ${industry}`,
      colors: (trendingColors[mood] || trendingColors.modern).slice(0, colorCount),
      mood: 'trending',
      usage: `Viral-ready colors for ${mood} ${industry} content`
    });
    
    await new Promise(resolve => setTimeout(resolve, 400));
    setColorPalettes(basePalettes);
    setLoadingProgress(100);
    setLoadingStage('🎉 Custom palettes generated!');
    
    setTimeout(() => {
      setGeneratingPalettes(false);
      setLoadingStage('');
      setLoadingProgress(0);
    }, 500);
  };
  
  const generateBrandKit = (selectedPalette = null) => {
    // Use selected palette or default to first palette
    const paletteToUse = selectedPalette || colorPalettes[0];
    const selectedColors = paletteToUse?.colors || ['#8B5CF6', '#EC4899', '#06B6D4'];
    
    const kit = {
      colors: {
        primary: selectedColors[0],
        secondary: selectedColors[1],
        accent: selectedColors[2] || selectedColors[0],
        text: '#1F2937',
        background: '#FFFFFF'
      },
      fonts: {
        heading: 'Inter, sans-serif',
        body: 'Inter, sans-serif',
        accent: 'Playfair Display, serif'
      },
      spacing: {
        small: '8px',
        medium: '16px',
        large: '24px',
        xlarge: '32px'
      },
      borderRadius: '8px',
      shadows: {
        subtle: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        medium: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        large: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
      },
      selectedPalette: paletteToUse // Store the palette info
    };
    setBrandKit(kit);
    
    // Auto-scroll to brand kit section
    setTimeout(() => {
      const brandKitElement = document.getElementById('brand-kit-section');
      if (brandKitElement) {
        brandKitElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
          inline: 'nearest'
        });
        
        // Add a subtle highlight animation
        brandKitElement.style.transform = 'scale(1.02)';
        brandKitElement.style.transition = 'transform 0.3s ease';
        setTimeout(() => {
          brandKitElement.style.transform = 'scale(1)';
        }, 300);
      }
    }, 100); // Small delay to ensure the kit is rendered
  };
  
  const exportBrandKit = () => {
    if (!brandKit) return;
    
    const exportData = {
      generatedBy: 'Creator Analysis Tool v1.7.0',
      timestamp: new Date().toISOString(),
      brandKit,
      colorPalettes,
      stylePreferences
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'brand-kit-export.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Regenerate specific category
  const regenerateCategory = async (categoryToRegenerate) => {
    if (!analysisResults) return;
    setGeneratingIdeas(true);
    
    setLoadingStage(`🔄 Regenerating ${categoryToRegenerate} ideas...`);
    setLoadingProgress(50);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Keep existing ideas but replace the specific category
    const newIdeas = contentIdeas.map(idea => {
      if (idea.category === categoryToRegenerate) {
        // Generate new idea for this category with variation
        const themes = analysisResults.themes || ["lifestyle", "entertainment"];
        const hooks = analysisResults.viralHookPatterns?.theirTopHooks || [
          "You won't believe this transformation...",
          "This changed everything...",
          "POV: You discover..."
        ];
        
        // Add variety to regenerated ideas
        const variations = {
          "Viral Replication": [
            { title: `${themes[0]} Glow-Up Challenge`, hook: "Watch this transformation..." },
            { title: `${themes[0]} Before & After Reveal`, hook: "The results are insane..." },
            { title: `${themes[0]} 30-Day Challenge`, hook: "Day 1 vs Day 30..." }
          ],
          "Trend Leverage": [
            { title: `Trending ${themes[1]} Secret`, hook: "Everyone's doing this wrong..." },
            { title: `${themes[1]} Trend Explained`, hook: "Here's why this trend works..." },
            { title: `Latest ${themes[1]} Hack`, hook: "This viral trick actually works..." }
          ]
        };
        
        const categoryVariations = variations[categoryToRegenerate] || [
          { title: `New ${themes[0]} Idea`, hook: hooks[Math.floor(Math.random() * hooks.length)] }
        ];
        
        const variation = categoryVariations[Math.floor(Math.random() * categoryVariations.length)];
        
        return {
          ...idea,
          title: variation.title,
          hook: variation.hook,
          id: Date.now() + Math.random() // New ID for regenerated idea
        };
      }
      return idea;
    });
    
    setLoadingProgress(100);
    setLoadingStage('🎉 Category regenerated!');
    
    setTimeout(() => {
      setContentIdeas(newIdeas);
      setGeneratingIdeas(false);
      setLoadingStage('');
      setLoadingProgress(0);
    }, 500);
  };

  return (
    <>
      <Head>
        <title>Creator Analysis Tool</title>
        <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{
          __html: `
            (function() {
              const theme = localStorage.getItem('darkMode');
              const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
              if (theme === 'true' || (!theme && prefersDark)) {
                document.documentElement.classList.add('dark');
              }
            })();
          `
        }} />
        <style dangerouslySetInnerHTML={{
          __html: `
            .transition-theme { transition: background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease; }
            .dark { color-scheme: dark; }
            .dark .gradient-bg { background: linear-gradient(135deg, #1f2937 0%, #111827 100%); }
            .dark .card-bg { background: #374151; border-color: #4b5563; }
            .dark .modal-bg { background: #1f2937; }
            .dark .input-bg { background: #374151; border-color: #4b5563; color: #f9fafb; }
            .dark .input-bg:focus { ring-color: #8b5cf6; border-color: #8b5cf6; }
            .dark .text-primary { color: #f9fafb; }
            .dark .text-secondary { color: #d1d5db; }
            
            /* Enhanced Loading Animations */
            @keyframes pulse { 
              0%, 100% { opacity: 1; }
              50% { opacity: 0.5; }
            }
            @keyframes shimmer {
              0% { background-position: -468px 0; }
              100% { background-position: 468px 0; }
            }
            @keyframes fadeInUp {
              from { opacity: 0; transform: translateY(20px); }
              to { opacity: 1; transform: translateY(0); }
            }
            @keyframes scaleIn {
              from { opacity: 0; transform: scale(0.9); }
              to { opacity: 1; transform: scale(1); }
            }
            
            .pulse-loading { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
            .shimmer-loading {
              background: linear-gradient(to right, #eeeeee 8%, #dddddd 18%, #eeeeee 33%);
              background-size: 800px 104px;
              animation: shimmer 1.5s ease-in-out infinite;
            }
            .dark .shimmer-loading {
              background: linear-gradient(to right, #374151 8%, #4b5563 18%, #374151 33%);
              background-size: 800px 104px;
            }
            .fade-in-up { animation: fadeInUp 0.6s ease-out; }
            .scale-in { animation: scaleIn 0.4s ease-out; }
            
            /* Progress bar glow effect */
            .progress-glow {
              box-shadow: 0 0 10px rgba(147, 51, 234, 0.5);
            }
            
            /* Sidebar animations and styles - v1.5.0 */
            .sidebar-transition {
              transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            }
            .sidebar-expanded {
              width: 280px;
            }
            .sidebar-collapsed {
              width: 80px;
            }
            .sidebar-item-hover {
              transition: all 0.2s ease;
            }
            .sidebar-item-hover:hover {
              transform: translateX(2px);
              box-shadow: 0 2px 8px rgba(147, 51, 234, 0.2);
            }
          `
        }} />
      </Head>
      
      <div className={`min-h-screen transition-theme ${darkMode ? 'gradient-bg text-primary' : 'bg-gradient-to-br from-purple-50 to-pink-50'} p-4`}>
        <div className="max-w-7xl mx-auto">
          
          {/* Header */}
          <div className={`transition-theme rounded-2xl shadow-xl p-6 mb-6 ${darkMode ? 'card-bg' : 'bg-white'}`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className={`text-3xl font-bold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'} flex items-center gap-3`}>
                <Sparkles className="text-purple-600" />
                Creator Analysis & Mimicry Tool
                <span className="text-sm font-normal px-2 py-1 bg-purple-100 text-purple-700 rounded-full">v1.8.0</span>
                </h1>
                <p className={`transition-theme mt-2 ${darkMode ? 'text-secondary' : 'text-gray-600'}`}>
                  Analyze any creator's real content and learn to mimic their success
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleDarkMode}
                  className={`p-2 rounded-lg transition-all hover:scale-105 ${darkMode ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                  {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                
                <button
                  onClick={() => setShowSetup(true)}
                  className={`px-4 py-2 transition-theme rounded-lg hover:scale-105 flex items-center gap-2 ${darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  <AlertCircle size={20} />
                  API Setup
                </button>
              </div>
            </div>

            {/* URL Input */}
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400`} size={20} />
                <input
                  type="text"
                  placeholder="Enter creator username (e.g., nike, mrbeast, charlidamelio)"
                  value={profileUrl}
                  onChange={(e) => setProfileUrl(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 rounded-lg transition-theme focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'input-bg' : 'border border-gray-200'}`}
                />
              </div>
              <button
                onClick={analyzeProfile}
                disabled={!profileUrl || analyzingProfile}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all hover:scale-105 disabled:opacity-50 flex items-center gap-2"
              >
                {analyzingProfile ? (
                  <>
                    <RefreshCw className="animate-spin" size={20} />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <BarChart3 size={20} />
                    Deep Analyze
                  </>
                )}
              </button>
            </div>

            {/* Enhanced Loading Animation */}
            {(analyzingProfile || generatingIdeas) && (
              <div className={`mt-4 p-6 rounded-lg transition-theme scale-in ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                <div className="flex items-center justify-center space-x-6">
                  {/* Enhanced Animated spinner with glow */}
                  <div className="relative">
                    <div className={`w-14 h-14 rounded-full border-4 ${darkMode ? 'border-gray-600' : 'border-gray-300'}`}></div>
                    <div className="absolute top-0 left-0 w-14 h-14 rounded-full border-4 border-purple-600 border-t-transparent animate-spin" style={{ filter: 'drop-shadow(0 0 8px rgba(147, 51, 234, 0.6))' }}></div>
                    <div className="absolute top-2 left-2 w-10 h-10 rounded-full border-2 border-pink-500 border-t-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}></div>
                  </div>
                  
                  {/* Enhanced Progress info */}
                  <div className="text-center flex-1">
                    <div className={`text-xl font-bold mb-3 transition-theme pulse-loading ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                      {loadingStage || (analyzingProfile ? "🚀 Starting analysis..." : "💡 Generating ideas...")}
                    </div>
                    
                    {/* Enhanced Progress bar with glow */}
                    <div className={`w-full h-3 rounded-full mb-3 transition-theme ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                      <div 
                        className="h-full bg-gradient-to-r from-purple-600 via-purple-500 to-pink-600 rounded-full transition-all duration-300 ease-out progress-glow"
                        style={{ width: `${loadingProgress}%` }}
                      ></div>
                    </div>
                    
                    <div className={`text-sm font-medium transition-theme ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                      {loadingProgress}% Complete
                    </div>
                  </div>
                </div>
                
                {/* Enhanced Loading dots with different sizes */}
                <div className="flex justify-center mt-6 space-x-2">
                  <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-pink-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '450ms' }}></div>
                  <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '600ms' }}></div>
                </div>
                
                {/* Shimmer effect for additional visual interest */}
                <div className={`mt-4 h-1 rounded-full shimmer-loading`}></div>
              </div>
            )}

            {/* Analysis Status */}
            {analysisResults && !analyzingProfile && (
              <div className={`mt-4 p-3 rounded-lg flex items-center gap-3 transition-theme ${darkMode ? 'bg-blue-900 border border-blue-800' : 'bg-blue-50 border border-blue-200'}`}>
                <Star className="text-blue-600" size={20} />
                <div className="text-sm">
                  <span className={`font-medium transition-theme ${darkMode ? 'text-blue-400' : 'text-blue-800'}`}>Analysis Complete:</span>
                  <span className={`ml-2 transition-theme ${darkMode ? 'text-blue-300' : 'text-blue-600'}`}>
                    {analysisResults.videosAnalyzed || 0} videos analyzed • 
                    {analysisResults.analysisType || 'Basic Analysis'} • 
                    API: {analysisResults.apiUsed || 'Demo'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* New Sidebar Layout - v1.5.0 */}
          <div className="flex gap-6">
            
            {/* Collapsible Sidebar */}
            <div className={`sidebar-transition ${sidebarCollapsed ? 'sidebar-collapsed' : 'sidebar-expanded'} flex-shrink-0`}>
              <div className={`h-full transition-theme rounded-2xl shadow-xl p-4 ${darkMode ? 'card-bg' : 'bg-white'}`}>
                
                {/* Sidebar Header */}
                <div className="flex items-center justify-between mb-6">
                  {!sidebarCollapsed && (
                    <h2 className={`text-lg font-semibold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Navigation</h2>
                  )}
                  <button
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    className={`p-2 rounded-lg transition-all hover:scale-105 ${darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                    title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                  >
                    {sidebarCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
                  </button>
                </div>

                {/* Navigation Sections */}
                <div className="space-y-6">
                  {Object.entries(sidebarNavigation).map(([sectionName, items]) => (
                    <div key={sectionName}>
                      {!sidebarCollapsed && (
                        <h3 className={`text-xs font-semibold uppercase tracking-wider mb-3 transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          {sectionName}
                        </h3>
                      )}
                      <div className="space-y-1">
                        {items.map((item) => {
                          const IconComponent = item.icon;
                          const isActive = activeTab === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => setActiveTab(item.id)}
                              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg sidebar-item-hover transition-all ${
                                isActive
                                  ? darkMode ? 'bg-purple-900 text-purple-300 shadow-lg border border-purple-800' : 'bg-purple-100 text-purple-700 shadow-lg border border-purple-200'
                                  : darkMode ? 'text-gray-300 hover:text-gray-100 hover:bg-gray-700' : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                              }`}
                              title={sidebarCollapsed ? item.label : ''}
                            >
                              <IconComponent size={20} className="flex-shrink-0" />
                              {!sidebarCollapsed && (
                                <div className="flex-1 text-left">
                                  <div className="font-medium">{item.label}</div>
                                  <div className={`text-xs transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                    {item.description}
                                  </div>
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1">
              <div className={`transition-theme rounded-2xl shadow-xl p-6 ${darkMode ? 'card-bg' : 'bg-white'}`}>

            {/* All tab content here - enhanced for v1.5.0 */}
            
            {/* NEW: Viral Hook Generator - v1.5.0 */}
            {activeTab === "viral-hooks" && (
              <div>
                <div className="text-center mb-8">
                  <h2 className={`text-2xl font-bold mb-4 flex items-center justify-center gap-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                    <Zap className="text-purple-600" size={32} />
                    🔥 Viral Hook Generator
                  </h2>
                  <p className={`text-lg transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    Generate viral hooks based on proven patterns from successful creators
                  </p>
                </div>
                
                {analysisResults ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Hook Templates */}
                      <div className={`p-6 rounded-lg border transition-theme ${darkMode ? 'bg-gradient-to-br from-purple-900 to-pink-900 border-purple-800' : 'bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200'}`}>
                        <h3 className={`text-lg font-semibold mb-4 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>📝 Generated Hooks</h3>
                        <div className="space-y-3">
                          {[
                            "You won't believe what happened when I tried this...",
                            "This $5 hack changed everything...",
                            "POV: You discover the secret that...",
                            "Watch me transform this in 60 seconds...",
                            "The moment I realized I've been doing this wrong..."
                          ].map((hook, index) => (
                            <div key={index} className={`p-3 rounded border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                              <p className={`text-sm transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>"{hook}"</p>
                              <button className="mt-2 text-purple-600 hover:text-purple-700 text-xs font-medium">
                                Copy Hook
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Hook Patterns */}
                      <div className={`p-6 rounded-lg border transition-theme ${darkMode ? 'bg-gradient-to-br from-blue-900 to-teal-900 border-blue-800' : 'bg-gradient-to-br from-blue-50 to-teal-50 border-blue-200'}`}>
                        <h3 className={`text-lg font-semibold mb-4 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>🎯 Hook Patterns</h3>
                        <div className="space-y-2">
                          {[
                            "Problem → Solution",
                            "Before → After",
                            "Secret Reveal",
                            "Controversy/Hot Take",
                            "Story Hook",
                            "Question Hook"
                          ].map((pattern, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                              <span className={`text-sm transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{pattern}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <button className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all hover:scale-105 font-semibold">
                      🔄 Generate New Viral Hooks
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Zap className={`mx-auto mb-4 transition-theme ${darkMode ? 'text-gray-600' : 'text-gray-300'}`} size={64} />
                    <p className={`mb-2 transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Analyze a creator first to generate personalized viral hooks</p>
                    <p className={`text-sm transition-theme ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>We'll create hooks based on their successful patterns</p>
                  </div>
                )}
              </div>
            )}

            {/* All tab content here - making this complete and simple */}
            {activeTab === "analytics" && (
              <div>
                {performanceData ? (
                  <div className="space-y-8 fade-in-up">

{/* Export Buttons */}
                    <div className="mb-6">
                      <button 
  onClick={exportToCSV}
  className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg mr-2"
>
  📊 Export CSV
</button>
                    <button 
  onClick={exportToPDF}
  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
>
  📄 PDF Report
</button>
</div>

                    
                    {/* Performance Metrics Overview */}
                    <div>
                      <h3 className={`text-xl font-semibold mb-4 flex items-center gap-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                        <Activity className="text-purple-600" />
                        📊 Performance Analytics Dashboard
                      </h3>
                      
                      {/* Key Metrics Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                        <div className={`p-4 rounded-lg transition-theme ${darkMode ? 'bg-gradient-to-br from-purple-900 to-purple-800 border border-purple-700' : 'bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200'}`}>
                          <div className="flex items-center justify-between mb-2">
                            <Eye className="text-purple-600" size={20} />
                            <span className={`text-sm transition-theme ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>Avg Views</span>
                          </div>
                          <p className={`text-2xl font-bold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                            {(performanceData.metrics.avgViews / 1000).toFixed(1)}K
                          </p>
                          <div className={`flex items-center gap-1 text-xs mt-1 ${performanceData.metrics.growthTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {performanceData.metrics.growthTrend >= 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                            {Math.abs(performanceData.metrics.growthTrend)}% trend
                          </div>
                        </div>
                        
                        <div className={`p-4 rounded-lg transition-theme ${darkMode ? 'bg-gradient-to-br from-pink-900 to-pink-800 border border-pink-700' : 'bg-gradient-to-br from-pink-50 to-pink-100 border border-pink-200'}`}>
                          <div className="flex items-center justify-between mb-2">
                            <Heart className="text-pink-600" size={20} />
                            <span className={`text-sm transition-theme ${darkMode ? 'text-pink-400' : 'text-pink-600'}`}>Avg Engagement</span>
                          </div>
                          <p className={`text-2xl font-bold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                            {performanceData.metrics.avgEngagement}%
                          </p>
                          <p className={`text-xs transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Likes/Views ratio</p>
                        </div>
                        
                        <div className={`p-4 rounded-lg transition-theme ${darkMode ? 'bg-gradient-to-br from-blue-900 to-blue-800 border border-blue-700' : 'bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200'}`}>
                          <div className="flex items-center justify-between mb-2">
                            <Award className="text-blue-600" size={20} />
                            <span className={`text-sm transition-theme ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>Best Video</span>
                          </div>
                          <p className={`text-2xl font-bold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                            {(performanceData.metrics.bestVideo.views / 1000).toFixed(1)}K
                          </p>
                          <p className={`text-xs transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{performanceData.metrics.bestVideo.title.slice(0, 20)}...</p>
                        </div>
                        
                        <div className={`p-4 rounded-lg transition-theme ${darkMode ? 'bg-gradient-to-br from-green-900 to-green-800 border border-green-700' : 'bg-gradient-to-br from-green-50 to-green-100 border border-green-200'}`}>
                          <div className="flex items-center justify-between mb-2">
                            <TrendingUp className="text-green-600" size={20} />
                            <span className={`text-sm transition-theme ${darkMode ? 'text-green-400' : 'text-green-600'}`}>Total Views</span>
                          </div>
                          <p className={`text-2xl font-bold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                            {(performanceData.metrics.totalViews / 1000000).toFixed(1)}M
                          </p>
                          <p className={`text-xs transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Across {performanceData.metrics.videosAnalyzed} videos analyzed</p>
                        </div>
                      </div>
                    </div>

                    {/* Performance Over Time Chart */}
                    <div className={`p-6 rounded-lg border transition-theme ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                      <h4 className={`text-lg font-semibold mb-4 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Performance Trends</h4>
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={performanceData.performanceOverTime}>
                            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#4b5563' : '#e5e7eb'} />
                            <XAxis 
                              dataKey="date" 
                              stroke={chartColors.text}
                              fontSize={12}
                            />
                            <YAxis 
                              stroke={chartColors.text}
                              fontSize={12}
                            />
                            <Tooltip 
                              contentStyle={{
                                backgroundColor: chartColors.background,
                                border: `1px solid ${darkMode ? '#4b5563' : '#e5e7eb'}`,
                                borderRadius: '8px',
                                color: chartColors.text
                              }}
                            />
                            <Legend />
                            <Area
                              type="monotone"
                              dataKey="views"
                              stackId="1"
                              stroke={chartColors.primary}
                              fill={chartColors.primary}
                              fillOpacity={0.6}
                              name="Views (K)"
                            />
                            <Area
                              type="monotone"
                              dataKey="likes"
                              stackId="2"
                              stroke={chartColors.secondary}
                              fill={chartColors.secondary}
                              fillOpacity={0.6}
                              name="Likes (K)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Content Type Performance & Engagement Distribution */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Content Type Performance */}
                      <div className={`p-6 rounded-lg border transition-theme ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <h4 className={`text-lg font-semibold mb-4 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Content Type Performance</h4>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={performanceData.contentTypeData}>
                              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#4b5563' : '#e5e7eb'} />
                              <XAxis 
                                dataKey="name" 
                                stroke={chartColors.text}
                                fontSize={10}
                                angle={-45}
                                textAnchor="end"
                                height={60}
                              />
                              <YAxis 
                                stroke={chartColors.text}
                                fontSize={12}
                              />
                              <Tooltip 
                                contentStyle={{
                                  backgroundColor: chartColors.background,
                                  border: `1px solid ${darkMode ? '#4b5563' : '#e5e7eb'}`,
                                  borderRadius: '8px',
                                  color: chartColors.text
                                }}
                              />
                              <Bar 
                                dataKey="views" 
                                fill={chartColors.primary}
                                name="Avg Views (K)"
                                radius={[4, 4, 0, 0]}
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Engagement Distribution */}
                      <div className={`p-6 rounded-lg border transition-theme ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <h4 className={`text-lg font-semibold mb-4 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Engagement Distribution</h4>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={performanceData.engagementData}
                                cx="50%"
                                cy="50%"
                                outerRadius={80}
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                labelLine={false}
                                fontSize={12}
                              >
                                {performanceData.engagementData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip 
                                contentStyle={{
                                  backgroundColor: chartColors.background,
                                  border: `1px solid ${darkMode ? '#4b5563' : '#e5e7eb'}`,
                                  borderRadius: '8px',
                                  color: chartColors.text
                                }}
                                formatter={(value) => [value.toLocaleString(), 'Total']}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Video Performance Table */}
                    <div className={`p-6 rounded-lg border transition-theme ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                      <h4 className={`text-lg font-semibold mb-4 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Recent Content Performance</h4>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className={`border-b transition-theme ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                              <th className={`text-left p-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Date</th>
                              <th className={`text-left p-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Views (K)</th>
                              <th className={`text-left p-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Likes (K)</th>
                              <th className={`text-left p-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Engagement %</th>
                              <th className={`text-left p-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Performance</th>
                            </tr>
                          </thead>
                          <tbody>
                            {performanceData.performanceOverTime.slice(-5).map((video, index) => (
                              <tr key={index} className={`border-b transition-theme ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                                <td className={`p-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{video.date}</td>
                                <td className={`p-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{video.views}</td>
                                <td className={`p-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{video.likes}</td>
                                <td className={`p-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{video.engagement}%</td>
                                <td className="p-2">
                                  <span className={`px-2 py-1 rounded-full text-xs ${
                                    video.engagement > 5 ? 'bg-green-100 text-green-700' :
                                    video.engagement > 3 ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-red-100 text-red-700'
                                  }`}>
                                    {video.engagement > 5 ? 'Excellent' : video.engagement > 3 ? 'Good' : 'Needs Work'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                ) : analyticsLoading ? (
                  <div className="text-center py-12">
                    <div className="relative">
                      <div className={`w-14 h-14 rounded-full border-4 mx-auto mb-4 ${darkMode ? 'border-gray-600' : 'border-gray-300'}`}></div>
                      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-14 h-14 rounded-full border-4 border-purple-600 border-t-transparent animate-spin"></div>
                    </div>
                    <p className={`text-lg font-medium transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Processing Analytics...</p>
                    <p className={`text-sm transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Generating performance insights and charts</p>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Activity className={`mx-auto mb-4 transition-theme ${darkMode ? 'text-gray-600' : 'text-gray-300'}`} size={64} />
                    <p className={`mb-2 transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Analyze a creator first to see performance analytics</p>
                    <p className={`text-sm transition-theme ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>We'll show detailed performance charts, trends, and insights</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "analyze" && (
              <div>
                {analysisResults ? (
                  <div className="space-y-6 fade-in-up">
                    
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className={`p-4 rounded-lg transition-theme ${darkMode ? 'bg-purple-900 border border-purple-800' : 'bg-purple-50'}`}>
                        <div className="flex items-center justify-between mb-2">
                          <Users className="text-purple-600" size={20} />
                          <span className={`text-sm transition-theme ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>Followers</span>
                        </div>
                        <p className={`text-2xl font-bold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                          {analysisResults.profile.followers}
                        </p>
                      </div>
                      <div className={`p-4 rounded-lg transition-theme ${darkMode ? 'bg-pink-900 border border-pink-800' : 'bg-pink-50'}`}>
                        <div className="flex items-center justify-between mb-2">
                          <Heart className="text-pink-600" size={20} />
                          <span className={`text-sm transition-theme ${darkMode ? 'text-pink-400' : 'text-pink-600'}`}>Engagement</span>
                        </div>
                        <p className={`text-2xl font-bold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                          {analysisResults.profile.engagement}
                        </p>
                      </div>
                      <div className={`p-4 rounded-lg transition-theme ${darkMode ? 'bg-blue-900 border border-blue-800' : 'bg-blue-50'}`}>
                        <div className="flex items-center justify-between mb-2">
                          <Eye className="text-blue-600" size={20} />
                          <span className={`text-sm transition-theme ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>Avg Views</span>
                        </div>
                        <p className={`text-2xl font-bold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                          {analysisResults.profile.avgViews}
                        </p>
                      </div>
                      <div className={`p-4 rounded-lg transition-theme ${darkMode ? 'bg-green-900 border border-green-800' : 'bg-green-50'}`}>
                        <div className="flex items-center justify-between mb-2">
                          <Clock className="text-green-600" size={20} />
                          <span className={`text-sm transition-theme ${darkMode ? 'text-green-400' : 'text-green-600'}`}>Frequency</span>
                        </div>
                        <p className={`text-2xl font-bold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                          {analysisResults.contentPatterns?.postingFrequency || "Daily"}
                        </p>
                      </div>
                    </div>

                    {/* Top Content */}
                    <div>
                      <h3 className={`text-xl font-semibold mb-4 flex items-center gap-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                        <TrendingUp className="text-purple-600" />
                        📈 Real Top Performing Content
                      </h3>
                      <div className="space-y-3">
                        {(analysisResults.topContent || []).map((content, index) => (
                          <div key={index} className={`p-4 rounded-lg border transition-theme ${darkMode ? 'bg-gradient-to-r from-purple-900 to-pink-900 border-purple-800' : 'bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200'}`}>
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <h4 className={`font-semibold mb-1 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>{content.title}</h4>
                                {content.contentType && (
                                  <p className={`text-xs mb-1 transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Content Type: {content.contentType}</p>
                                )}
                                {content.successFactor && (
                                  <p className="text-xs text-green-600 mb-2">Success Factor: {content.successFactor}</p>
                                )}
                                {content.hook && (
                                  <p className="text-sm text-purple-600 italic mb-2">Hook: "{content.hook}"</p>
                                )}
                              </div>
                              <div className="flex gap-2">
                                {content.performance && (
                                  <span className={`px-3 py-1 rounded-full text-sm transition-theme ${darkMode ? 'bg-purple-800 text-purple-300' : 'bg-purple-100 text-purple-700'}`}>
                                    {content.performance}
                                  </span>
                                )}
                                {content.url && content.url !== "#" && (
                                  <a
                                    href={content.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`px-3 py-1 rounded-full text-sm transition-all hover:scale-105 flex items-center gap-1 ${darkMode ? 'bg-blue-800 text-blue-300 hover:bg-blue-700' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'}`}
                                  >
                                    <ExternalLink size={14} />
                                    Watch
                                  </a>
                                )}
                              </div>
                            </div>
                            <div className={`flex items-center gap-4 text-sm transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                              <span className="flex items-center gap-1">
                                <Eye size={16} /> {content.views?.toLocaleString() || content.views}
                              </span>
                              <span className="flex items-center gap-1">
                                <ThumbsUp size={16} /> {content.likes?.toLocaleString() || content.likes}
                              </span>
                              {content.engagementRate && (
                                <span className="flex items-center gap-1 text-green-600">
                                  <TrendingUp size={16} /> {content.engagementRate}% engagement
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Viral Hooks */}
                    {analysisResults.viralHookPatterns && (
                      <div>
                        <h3 className={`text-xl font-semibold mb-4 flex items-center gap-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                          <Zap className="text-purple-600" />
                          🔥 Their Actual Viral Hook Patterns
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className={`p-4 rounded-lg border transition-theme ${darkMode ? 'bg-purple-900 border-purple-800' : 'bg-purple-50 border-purple-200'}`}>
                            <h4 className={`font-semibold mb-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Top Hooks They Use</h4>
                            <div className="space-y-2">
                              {(analysisResults.viralHookPatterns.theirTopHooks || []).map((hook, index) => (
                                <div key={index} className={`p-2 rounded border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                                  <p className={`text-sm italic transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>"{hook}"</p>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className={`p-4 rounded-lg border transition-theme ${darkMode ? 'bg-blue-900 border-blue-800' : 'bg-blue-50 border-blue-200'}`}>
                            <h4 className={`font-semibold mb-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Success Patterns</h4>
                            <div className="space-y-2">
                              {(analysisResults.viralHookPatterns.patterns || []).map((pattern, index) => (
                                <div key={index} className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                                  <span className={`text-sm transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{pattern}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                ) : (
                  <div className="text-center py-12">
                    <BarChart3 className={`mx-auto mb-4 transition-theme ${darkMode ? 'text-gray-600' : 'text-gray-300'}`} size={64} />
                    <p className={`mb-2 transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Enter a creator username to start deep analysis</p>
                    <p className={`text-sm transition-theme ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>We'll analyze their real videos, hooks, and success patterns</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "mimic" && (
              <div>
                {analysisResults ? (
                  <div className="space-y-8">
                    {/* Header Section */}
                    <div className={`p-6 rounded-xl border transition-theme ${darkMode ? 'bg-gradient-to-r from-purple-900 to-pink-900 border-purple-800' : 'bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200'}`}>
                      <h3 className={`text-2xl font-bold mb-4 flex items-center gap-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                        <Target className="text-purple-600" />
                        🎯 Complete Mimicry Blueprint for @{analysisResults.profile?.username || 'Creator'}
                      </h3>
                      <p className={`text-lg leading-relaxed transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        {analysisResults.mimicStrategy?.overview || "Analyzing patterns to create a strategic approach for replicating their success..."}
                      </p>
                    </div>

                    {/* Creator Personality Analysis */}
                    {analysisResults.mimicStrategy?.creatorPersonality && (
                      <div>
                        <h4 className={`text-xl font-semibold mb-4 flex items-center gap-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                          🎭 Deep Personality Analysis
                        </h4>
                        <div className={`p-6 rounded-lg border transition-theme ${darkMode ? 'bg-gradient-to-br from-indigo-900 to-purple-900 border-indigo-800' : 'bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200'}`}>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                              <h5 className={`font-semibold mb-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Creator Archetype</h5>
                              <div className={`p-3 rounded border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                                <p className="text-lg font-medium text-indigo-600">
                                  {analysisResults.mimicStrategy.creatorPersonality.primaryArchetype}
                                </p>
                                <p className={`text-sm mt-1 transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                  {analysisResults.mimicStrategy.creatorPersonality.communicationStyle}
                                </p>
                              </div>
                            </div>
                            <div>
                              <h5 className={`font-semibold mb-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Core Traits</h5>
                              <div className="space-y-1">
                                {(analysisResults.mimicStrategy.creatorPersonality.coreTraits || []).map((trait, idx) => (
                                  <div key={idx} className={`px-3 py-1 rounded border text-sm transition-theme ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-white border-gray-200'}`}>
                                    {trait}
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <h5 className={`font-semibold mb-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Content DNA</h5>
                              <div className={`p-3 rounded border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                                <p className={`text-sm transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                  <strong>Hook Strategy:</strong> {analysisResults.mimicStrategy.contentDNA?.hookStrategy}
                                </p>
                                <p className={`text-sm mt-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                  <strong>Value:</strong> {analysisResults.mimicStrategy.contentDNA?.valueProportion}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Voice Mimicry Guide */}
                    {analysisResults.mimicStrategy?.voiceMimicryGuide && (
                      <div>
                        <h4 className={`text-xl font-semibold mb-4 flex items-center gap-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                          🎤 Voice Mimicry Guide
                        </h4>
                        <div className={`p-6 rounded-lg border transition-theme ${darkMode ? 'bg-gradient-to-br from-green-900 to-teal-900 border-green-800' : 'bg-gradient-to-br from-green-50 to-teal-50 border-green-200'}`}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <h5 className={`font-semibold mb-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Tone Replication</h5>
                              <div className={`p-4 rounded border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                                <p className={`text-sm transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                  {analysisResults.mimicStrategy.voiceMimicryGuide.toneReplication}
                                </p>
                              </div>
                            </div>
                            <div>
                              <h5 className={`font-semibold mb-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Language Patterns</h5>
                              <div className="space-y-2">
                                {(analysisResults.mimicStrategy.voiceMimicryGuide.languagePatterns || []).map((pattern, idx) => (
                                  <div key={idx} className={`px-3 py-2 rounded border text-sm font-mono transition-theme ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-white border-gray-200'}`}>
                                    "{pattern}"
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="mt-4">
                            <h5 className={`font-semibold mb-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Communication Style Guide</h5>
                            <div className={`p-4 rounded border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                              <p className={`text-sm transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                {analysisResults.mimicStrategy.voiceMimicryGuide.communicationStyle}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Personalized Content Formulas */}
                    {analysisResults.mimicStrategy?.personalizedContentFormulas && (
                      <div>
                        <h4 className={`text-xl font-semibold mb-4 flex items-center gap-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                          📝 Personalized Content Formulas
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {analysisResults.mimicStrategy.personalizedContentFormulas.map((formula, index) => (
                            <div key={index} className={`p-5 rounded-lg border shadow-sm hover:shadow-md transition-all ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                              <div className="flex items-start justify-between mb-3">
                                <h5 className={`font-semibold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>{formula.formula}</h5>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  formula.successRate === 'High' ? 'bg-green-100 text-green-700' :
                                  formula.successRate === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                  'bg-gray-100 text-gray-700'
                                }`}>
                                  {formula.successRate} Success Rate
                                </span>
                              </div>
                              <div className={`p-3 rounded border mb-3 transition-theme ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'}`}>
                                <p className={`text-sm font-mono transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{formula.template}</p>
                              </div>
                              <p className="text-sm text-purple-600 italic mb-2">
                                Personalized Example: "{formula.personalizedExample}"
                              </p>
                              <p className={`text-xs mb-2 transition-theme ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                                <strong>Personality Match:</strong> {formula.personalityAlignment}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Personalized Hooks */}
                    {analysisResults.mimicStrategy?.personalizedHooks && (
                      <div>
                        <h4 className={`text-xl font-semibold mb-4 flex items-center gap-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                          🪝 Personalized Hook Templates
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {analysisResults.mimicStrategy.personalizedHooks.map((hook, index) => (
                            <div key={index} className={`p-5 rounded-lg border transition-theme ${darkMode ? 'bg-gradient-to-br from-purple-900 to-pink-900 border-purple-800' : 'bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200'}`}>
                              <div className="flex items-start justify-between mb-3">
                                <h5 className={`font-semibold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>{hook.hookType}</h5>
                                <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                                  Personalized
                                </span>
                              </div>
                              <div className={`p-3 rounded border mb-3 transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                                <p className={`text-sm font-mono transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{hook.template}</p>
                              </div>
                              <p className="text-sm text-purple-600 italic mb-2">
                                In Their Voice: "{hook.personalizedExample}"
                              </p>
                              <p className={`text-xs transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                <strong>Psychology:</strong> {hook.psychologyBehind}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Niche-Specific Strategy */}
                    {analysisResults.mimicStrategy?.nicheSpecificStrategy && (
                      <div>
                        <h4 className={`text-xl font-semibold mb-4 flex items-center gap-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                          🎯 Niche-Specific Intelligence
                        </h4>
                        <div className={`p-6 rounded-lg border transition-theme ${darkMode ? 'bg-gradient-to-br from-orange-900 to-red-900 border-orange-800' : 'bg-gradient-to-br from-orange-50 to-red-50 border-orange-200'}`}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <h5 className={`font-semibold mb-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Industry Tactics</h5>
                              <div className={`p-4 rounded border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                                <p className={`text-sm transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                  {analysisResults.mimicStrategy.nicheSpecificStrategy.industryTactics}
                                </p>
                              </div>
                            </div>
                            <div>
                              <h5 className={`font-semibold mb-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Audience Approach</h5>
                              <div className={`p-4 rounded border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                                <p className={`text-sm transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                  {analysisResults.mimicStrategy.nicheSpecificStrategy.audienceApproach}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="mt-4">
                            <h5 className={`font-semibold mb-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Growth Levers</h5>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {(analysisResults.mimicStrategy.nicheSpecificStrategy.growthLevers || []).map((lever, idx) => (
                                <div key={idx} className={`px-3 py-2 rounded border text-sm transition-theme ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-white border-gray-200'}`}>
                                  • {lever}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Fallback: Use analysis data to create strategy */}
                    {!analysisResults.mimicStrategy && analysisResults.viralHookPatterns && (
                      <div className={`p-6 rounded-xl border transition-theme ${darkMode ? 'bg-gradient-to-r from-orange-900 to-red-900 border-orange-800' : 'bg-gradient-to-r from-orange-50 to-red-50 border-orange-200'}`}>
                        <h4 className={`font-semibold mb-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>🎯 Strategy Based on Analysis</h4>
                        <div className="space-y-3">
                          <div>
                            <h5 className={`font-medium mb-2 transition-theme ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>Hook Patterns to Copy:</h5>
                            <div className="space-y-1">
                              {(analysisResults.viralHookPatterns.theirTopHooks || []).slice(0, 3).map((hook, index) => (
                                <p key={index} className={`text-sm italic transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>"{hook}"</p>
                              ))}
                            </div>
                          </div>
                          
                          {analysisResults.topContent && (
                            <div>
                              <h5 className={`font-medium mb-2 transition-theme ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>Content Types to Replicate:</h5>
                              <div className="space-y-1">
                                {(analysisResults.topContent || []).slice(0, 3).map((content, index) => (
                                  <p key={index} className={`text-sm transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>• {content.title}</p>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Target className={`mx-auto mb-4 transition-theme ${darkMode ? 'text-gray-600' : 'text-gray-300'}`} size={64} />
                    <p className={`mb-2 transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Analyze a creator first to see their complete mimicry strategy</p>
                    <p className={`text-sm transition-theme ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>We'll provide content formulas, hook templates, posting strategies, and growth predictions</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "ideas" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className={`text-xl font-semibold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Content Ideas</h3>
                  <button
                    onClick={generateContentIdeas}
                    disabled={!analysisResults || generatingIdeas}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all hover:scale-105 disabled:opacity-50 flex items-center gap-2"
                  >
                    {generatingIdeas ? (
                      <>
                        <RefreshCw className="animate-spin" size={18} />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} />
                        Generate Ideas
                      </>
                    )}
                  </button>
                </div>

                {contentIdeas.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 fade-in-up">
                    {contentIdeas.map((idea, index) => (
                      <div key={index} className={`p-6 rounded-xl border shadow-lg hover:shadow-xl transition-all scale-in ${darkMode ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700' : 'bg-gradient-to-br from-white to-gray-50 border-gray-200'}`} style={{ animationDelay: `${index * 0.1}s` }}>
                        
                        {/* Header with Category Badge */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                idea.category === 'Viral Replication' ? 'bg-red-100 text-red-700' :
                                idea.category === 'Trend Leverage' ? 'bg-blue-100 text-blue-700' :
                                idea.category === 'Personal Brand' ? 'bg-green-100 text-green-700' :
                                idea.category === 'Educational Value' ? 'bg-yellow-100 text-yellow-700' :
                                idea.category === 'Controversy Hook' ? 'bg-orange-100 text-orange-700' :
                                'bg-purple-100 text-purple-700'
                              }`}>
                                {idea.category}
                              </span>
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                idea.confidence === 'High' ? 'bg-green-500 text-white' :
                                idea.confidence === 'Medium' ? 'bg-yellow-500 text-white' :
                                'bg-gray-500 text-white'
                              }`}>
                                {idea.confidence} Confidence
                              </span>
                              <button
                                onClick={() => regenerateCategory(idea.category)}
                                disabled={generatingIdeas}
                                className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
                                title={`Regenerate ${idea.category} idea`}
                              >
                                <RefreshCw size={12} className={generatingIdeas ? 'animate-spin' : ''} />
                              </button>
                            </div>
                            <h4 className={`text-xl font-bold mb-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>{idea.title}</h4>
                          </div>
                          <div className="text-right">
                            <div className={`text-sm font-medium transition-theme ${darkMode ? 'text-green-400' : 'text-green-600'}`}>📊 {idea.estimatedViews}</div>
                            <div className={`text-xs transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Est. Views</div>
                          </div>
                        </div>

                        {/* Description */}
                        <p className={`mb-4 leading-relaxed transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{idea.description}</p>
                        
                        {/* Hook */}
                        <div className={`p-3 rounded-lg mb-4 transition-theme ${darkMode ? 'bg-purple-900 border border-purple-800' : 'bg-purple-50 border border-purple-200'}`}>
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm text-purple-600 font-medium">🪝 Viral Hook:</p>
                            <button
                              onClick={() => copyToClipboard(idea.hook, 'Hook')}
                              className="p-1 rounded hover:bg-purple-200 dark:hover:bg-purple-800 transition-all"
                              title="Copy hook"
                            >
                              <Copy size={12} />
                            </button>
                          </div>
                          <p className={`italic transition-theme ${darkMode ? 'text-purple-300' : 'text-purple-700'}`}>"{idea.hook}"</p>
                        </div>

                        {/* Reasoning */}
                        <div className={`p-3 rounded-lg mb-4 transition-theme ${darkMode ? 'bg-blue-900 border border-blue-800' : 'bg-blue-50 border border-blue-200'}`}>
                          <p className="text-sm text-blue-600 font-medium mb-1">🧠 Why This Will Work:</p>
                          <p className={`text-sm transition-theme ${darkMode ? 'text-blue-300' : 'text-blue-700'}`}>{idea.reasoning}</p>
                        </div>

                        {/* Success Factors */}
                        <div className="mb-4">
                          <p className={`text-sm font-medium mb-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>✨ Success Factors:</p>
                          <div className="flex flex-wrap gap-1">
                            {idea.successFactors?.map((factor, idx) => (
                              <span key={idx} className={`px-2 py-1 rounded text-xs transition-theme ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                                {factor}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Meta Information Grid */}
                        <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
                          <div>
                            <span className={`font-medium transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>⏱️ Time to Create:</span>
                            <p className={`transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{idea.timeToCreate}</p>
                          </div>
                          <div>
                            <span className={`font-medium transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>🎯 Difficulty:</span>
                            <p className={`transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{idea.difficulty}</p>
                          </div>
                          <div className="col-span-2">
                            <span className={`font-medium transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>📅 Best Posting Time:</span>
                            <p className={`transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{idea.bestPosting}</p>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              const fullIdea = `${idea.title}\n\nDescription: ${idea.description}\n\nHook: "${idea.hook}"\n\nCategory: ${idea.category}\nConfidence: ${idea.confidence}\nEstimated Views: ${idea.estimatedViews}\nDifficulty: ${idea.difficulty}\nTime to Create: ${idea.timeToCreate}\nBest Posting Time: ${idea.bestPosting}\n\nSuccess Factors: ${idea.successFactors?.join(', ')}\n\nReasoning: ${idea.reasoning}`;
                              copyToClipboard(fullIdea, 'Full idea');
                            }}
                            className="flex-1 py-3 px-4 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-all hover:scale-105 flex items-center justify-center gap-2 font-medium"
                          >
                            <Copy size={16} />
                            Copy Full Idea
                          </button>
                          <button
                            onClick={() => generateScript(idea)}
                            className="flex-1 py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all hover:scale-105 flex items-center justify-center gap-2 font-medium"
                          >
                            <FileText size={16} />
                            Generate Script
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Lightbulb className={`mx-auto mb-4 transition-theme ${darkMode ? 'text-gray-600' : 'text-gray-300'}`} size={64} />
                    <p className={`transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {analysisResults ? 'Click "Generate Ideas" to get content suggestions' : "Analyze a creator first"}
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "scripts" && (
              <div>
                {scriptTemplate ? (
                  <div className={`p-6 rounded-lg transition-theme ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className={`text-xl font-semibold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>Generated Script</h3>
                      <Download size={20} className="text-purple-600" />
                    </div>
                    <pre className={`whitespace-pre-wrap text-sm transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{scriptTemplate}</pre>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className={`mx-auto mb-4 transition-theme ${darkMode ? 'text-gray-600' : 'text-gray-300'}`} size={64} />
                    <p className={`transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Generate content ideas first, then click on an idea to create a script</p>
                  </div>
                )}
              </div>
            )}

            {/* NEW: Visual Style Library Tab - v1.7.0 */}
            {activeTab === "style-library" && (
              <div>
                <div className="text-center mb-8">
                  <h2 className={`text-2xl font-bold mb-4 flex items-center justify-center gap-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                    <Sparkles className="text-purple-600" size={32} />
                    🎨 Visual Style Library
                  </h2>
                  <p className={`text-lg transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    Create consistent, professional branding with AI-generated color palettes and style templates
                  </p>
                </div>

                {/* Style Preferences */}
                <div className={`p-6 rounded-lg border mb-6 transition-theme ${darkMode ? 'bg-gradient-to-br from-indigo-900 to-purple-900 border-indigo-800' : 'bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200'}`}>
                  <h3 className={`text-lg font-semibold mb-4 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>⚙️ Style Preferences</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Mood</label>
                      <select 
                        value={stylePreferences.mood}
                        onChange={(e) => {
                          setStylePreferences({...stylePreferences, mood: e.target.value});
                          // Auto-regenerate if palettes exist
                          if (colorPalettes.length > 0) {
                            setTimeout(() => generateColorPalettes(), 300);
                          }
                        }}
                        className={`w-full p-2 rounded border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-white border-gray-300'}`}
                      >
                        <option value="modern">Modern</option>
                        <option value="minimal">Minimal</option>
                        <option value="energetic">Energetic</option>
                        <option value="professional">Professional</option>
                        <option value="playful">Playful</option>
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Industry</label>
                      <select 
                        value={stylePreferences.industry}
                        onChange={(e) => {
                          setStylePreferences({...stylePreferences, industry: e.target.value});
                          // Auto-regenerate if palettes exist
                          if (colorPalettes.length > 0) {
                            setTimeout(() => generateColorPalettes(), 300);
                          }
                        }}
                        className={`w-full p-2 rounded border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-white border-gray-300'}`}
                      >
                        <option value="general">General</option>
                        <option value="lifestyle">Lifestyle</option>
                        <option value="business">Business</option>
                        <option value="fitness">Fitness</option>
                        <option value="food">Food</option>
                        <option value="fashion">Fashion</option>
                        <option value="tech">Technology</option>
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Colors</label>
                      <select 
                        value={stylePreferences.colorCount}
                        onChange={(e) => {
                          setStylePreferences({...stylePreferences, colorCount: parseInt(e.target.value)});
                          // Auto-regenerate if palettes exist
                          if (colorPalettes.length > 0) {
                            setTimeout(() => generateColorPalettes(), 300);
                          }
                        }}
                        className={`w-full p-2 rounded border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-white border-gray-300'}`}
                      >
                        <option value={3}>3 Colors</option>
                        <option value={5}>5 Colors</option>
                        <option value={7}>7 Colors</option>
                      </select>
                    </div>
                  </div>
                  
                  {/* Preference Indicator */}
                  <div className={`mt-4 p-3 rounded border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                    <p className={`text-sm transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      <strong>Current Selection:</strong> {stylePreferences.mood} mood • {stylePreferences.industry} industry • {stylePreferences.colorCount} colors
                      {colorPalettes.length > 0 && <span className="text-green-600 ml-2">✨ Palettes will update automatically</span>}
                    </p>
                  </div>
                </div>

                {/* Generate Palettes Button */}
                <div className="text-center mb-6">
                  <button
                    onClick={generateColorPalettes}
                    disabled={generatingPalettes}
                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all hover:scale-105 disabled:opacity-50 flex items-center gap-2 mx-auto"
                  >
                    {generatingPalettes ? (
                      <>
                        <RefreshCw className="animate-spin" size={20} />
                        Generating Palettes...
                      </>
                    ) : (
                      <>
                        <Sparkles size={20} />
                        Generate Color Palettes
                      </>
                    )}
                  </button>
                </div>

                {/* Loading Animation for Style Library */}
                {generatingPalettes && (
                  <div className={`p-6 rounded-lg border mb-6 transition-theme ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center justify-center space-x-6">
                      <div className="relative">
                        <div className={`w-12 h-12 rounded-full border-4 ${darkMode ? 'border-gray-600' : 'border-gray-300'}`}></div>
                        <div className="absolute top-0 left-0 w-12 h-12 rounded-full border-4 border-purple-600 border-t-transparent animate-spin"></div>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-bold mb-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                          {loadingStage || "🎨 Generating style palettes..."}
                        </div>
                        <div className={`w-64 h-2 rounded-full mb-2 transition-theme ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                          <div 
                            className="h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full transition-all duration-300"
                            style={{ width: `${loadingProgress}%` }}
                          ></div>
                        </div>
                        <div className={`text-sm transition-theme ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                          {loadingProgress}% Complete
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Color Palettes Display */}
                {colorPalettes.length > 0 && (
                  <div className="space-y-6 fade-in-up">
                    <h3 className={`text-xl font-semibold mb-4 flex items-center gap-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                      🌈 Generated Color Palettes
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {colorPalettes.map((palette, index) => (
                        <div key={index} className={`p-6 rounded-xl border shadow-lg hover:shadow-xl transition-all ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h4 className={`text-lg font-semibold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>{palette.name}</h4>
                              <p className={`text-sm transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{palette.description}</p>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              palette.mood === 'energetic' ? 'bg-red-100 text-red-700' :
                              palette.mood === 'warm' ? 'bg-orange-100 text-orange-700' :
                              palette.mood === 'professional' ? 'bg-blue-100 text-blue-700' :
                              palette.mood === 'trendy' ? 'bg-purple-100 text-purple-700' :
                              palette.mood === 'minimal' ? 'bg-gray-100 text-gray-700' :
                              'bg-green-100 text-green-700'
                            }`}>
                              {palette.mood}
                            </span>
                          </div>
                          
                          {/* Color Swatches */}
                          <div className="flex gap-2 mb-4">
                            {palette.colors.map((color, colorIndex) => (
                              <div key={colorIndex} className="flex-1">
                                <div 
                                  className="w-full h-16 rounded-lg cursor-pointer transition-transform hover:scale-105 shadow-sm"
                                  style={{ backgroundColor: color }}
                                  onClick={() => copyToClipboard(color, 'Color')}
                                  title={`Click to copy ${color}`}
                                ></div>
                                <p className={`text-xs text-center mt-1 font-mono transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                  {color}
                                </p>
                              </div>
                            ))}
                          </div>
                          
                          {/* Usage Info */}
                          <div className={`p-3 rounded border mb-4 transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                            <p className={`text-sm transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                              <strong>Best for:</strong> {palette.usage}
                            </p>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                const paletteText = `${palette.name}\n${palette.colors.join(', ')}`;
                                copyToClipboard(paletteText, 'Palette');
                              }}
                              className="flex-1 py-2 px-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-all hover:scale-105 flex items-center justify-center gap-2 text-sm"
                            >
                              <Copy size={14} />
                              Copy Palette
                            </button>
                            <button
                              onClick={() => {
                                generateBrandKit(palette);
                              }}
                              className="flex-1 py-2 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all hover:scale-105 flex items-center justify-center gap-2 text-sm"
                            >
                              <Award size={14} />
                              Use for Brand Kit
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Brand Kit Display */}
                {brandKit && (
                  <div id="brand-kit-section" className={`mt-8 p-6 rounded-xl border transition-theme ${darkMode ? 'bg-gradient-to-br from-purple-900 to-pink-900 border-purple-800' : 'bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200'}`}>
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className={`text-xl font-semibold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>
                          🎨 Complete Brand Kit
                        </h3>
                        {brandKit.selectedPalette && (
                          <p className={`text-sm mt-1 transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            Based on: <span className="font-medium text-purple-600">{brandKit.selectedPalette.name}</span>
                          </p>
                        )}
                      </div>
                      <button
                        onClick={exportBrandKit}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all hover:scale-105 flex items-center gap-2"
                      >
                        <Download size={16} />
                        Export Kit
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {/* Colors */}
                      <div className={`p-4 rounded-lg border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                        <h4 className={`font-semibold mb-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>🎨 Colors</h4>
                        <div className="space-y-2">
                          {Object.entries(brandKit.colors).map(([name, color]) => (
                            <div key={name} className="flex items-center gap-3">
                              <div 
                                className="w-6 h-6 rounded border cursor-pointer shadow-sm"
                                style={{ backgroundColor: color }}
                                onClick={() => copyToClipboard(color, `${name} color`)}
                                title={`Click to copy ${color}`}
                              ></div>
                              <span className={`text-sm capitalize transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{name}</span>
                              <span className={`text-xs font-mono transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{color}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Typography */}
                      <div className={`p-4 rounded-lg border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                        <h4 className={`font-semibold mb-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>📝 Typography</h4>
                        <div className="space-y-2">
                          {Object.entries(brandKit.fonts).map(([type, font]) => (
                            <div key={type} className="text-sm">
                              <span className={`capitalize font-medium transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{type}: </span>
                              <span className={`transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{font}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Spacing & Effects */}
                      <div className={`p-4 rounded-lg border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                        <h4 className={`font-semibold mb-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>⚙️ Design System</h4>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className={`font-medium transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Border Radius: </span>
                            <span className={`transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{brandKit.borderRadius}</span>
                          </div>
                          <div>
                            <span className={`font-medium transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Spacing Scale: </span>
                            <div className="mt-1 space-y-1">
                              {Object.entries(brandKit.spacing).map(([size, value]) => (
                                <div key={size} className="flex justify-between">
                                  <span className={`capitalize transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{size}:</span>
                                  <span className={`font-mono transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{value}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Brand Kit Preview */}
                    <div className={`mt-6 p-4 rounded-lg border transition-theme ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                      <h4 className={`font-semibold mb-3 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>🖼️ Brand Preview</h4>
                      <div 
                        className="p-6 rounded-lg"
                        style={{ 
                          backgroundColor: brandKit.colors.background,
                          color: brandKit.colors.text,
                          borderRadius: brandKit.borderRadius
                        }}
                      >
                        <h5 
                          className="text-xl font-bold mb-2"
                          style={{ color: brandKit.colors.primary, fontFamily: brandKit.fonts.heading }}
                        >
                          Your Brand Name
                        </h5>
                        <p 
                          className="mb-3"
                          style={{ fontFamily: brandKit.fonts.body }}
                        >
                          This is how your brand will look with the selected style. Professional, consistent, and engaging.
                        </p>
                        <button
                          className="px-4 py-2 rounded text-white font-medium"
                          style={{ 
                            backgroundColor: brandKit.colors.secondary,
                            borderRadius: brandKit.borderRadius
                          }}
                        >
                          Call to Action
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Empty State */}
                {colorPalettes.length === 0 && !generatingPalettes && (
                  <div className="text-center py-12">
                    <Sparkles className={`mx-auto mb-4 transition-theme ${darkMode ? 'text-gray-600' : 'text-gray-300'}`} size={64} />
                    <p className={`mb-2 transition-theme ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Generate color palettes to start building your visual brand</p>
                    <p className={`text-sm transition-theme ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>AI-powered palettes based on successful creators and your style preferences</p>
                  </div>
                )}
              </div>
            )}
          </div>

            {/* Social Media Scheduler Tab - v1.8.0 */}
            {activeTab === "scheduler" && (
              <div>
                <SocialMediaScheduler darkMode={darkMode} />
              </div>
            )}

            {/* End Main Content Area */}
            </div>
          {/* End Sidebar Layout */}
          </div>

          {/* Copy Success Toast */}
          {copySuccess && (
            <div className="fixed top-4 right-4 z-50">
              <div className={`px-4 py-2 rounded-lg shadow-lg transition-all ${darkMode ? 'bg-green-800 text-green-200' : 'bg-green-100 text-green-800'} border border-green-300`}>
                <div className="flex items-center gap-2">
                  <Copy size={16} />
                  {copySuccess}
                </div>
              </div>
            </div>
          )}

          {/* API Setup Modal */}
          {showSetup && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className={`rounded-2xl shadow-2xl max-w-2xl w-full transition-theme ${darkMode ? 'modal-bg' : 'bg-white'}`}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className={`text-2xl font-bold transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>API Status</h2>
                    <button 
                      onClick={() => setShowSetup(false)} 
                      className={`transition-all hover:scale-110 ${darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      <X size={24} />
                    </button>
                  </div>

                  <div className={`border p-4 rounded-lg transition-theme ${darkMode ? 'bg-green-900 border-green-800' : 'bg-green-50 border-green-200'}`}>
                    <h3 className={`font-semibold mb-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>✅ Enhanced Analysis Ready</h3>
                    <p className={`text-sm mb-3 transition-theme ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      Your enhanced mimicry strategy tool is ready with AI-powered analysis.
                    </p>
                  </div>

                  <div className="mt-6">
                    <h3 className={`font-semibold mb-2 transition-theme ${darkMode ? 'text-primary' : 'text-gray-800'}`}>📈 Try These Creators</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {["nike", "mrbeast", "charlidamelio", "khabylame"].map((creator) => (
                        <button
                          key={creator}
                          onClick={() => {
                            setProfileUrl(creator);
                            setShowSetup(false);
                          }}
                          className={`text-left px-3 py-2 border rounded transition-all hover:scale-105 ${darkMode ? 'bg-gray-700 border-gray-600 hover:bg-gray-600 text-gray-300' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
                        >
                          @{creator}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end mt-6">
                    <button
                      onClick={() => setShowSetup(false)}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all hover:scale-105"
                    >
                      Start Analyzing
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default SocialContentAnalyzer;