// 🚀 SOCIAL MEDIA SCHEDULER FUNCTIONS v1.8.0
// Add these functions to your index.js file after the existing functions

// ===========================================
// SCHEDULER FUNCTIONS - v1.8.0
// ===========================================

// Connect to social media platform (OAuth simulation)
const connectPlatform = async (platform) => {
  setConnectingAccount(true);
  setSelectedPlatform(platform);
  
  try {
    const response = await fetch('/api/scheduler/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform })
    });
    
    if (response.ok) {
      const data = await response.json();
      setConnectedAccounts(prev => [...prev, {
        id: data.connection.accountInfo.id,
        platform: platform,
        username: data.connection.accountInfo.username,
        displayName: data.connection.accountInfo.displayName,
        followers: data.connection.accountInfo.followers,
        verified: data.connection.accountInfo.verified,
        profileImage: data.connection.accountInfo.profileImage,
        permissions: data.connection.permissions,
        connectedAt: data.connection.connectedAt
      }]);
      
      setCopySuccess(`Successfully connected to ${platform}!`);
      setTimeout(() => setCopySuccess(''), 3000);
    }
  } catch (error) {
    console.error('Connection failed:', error);
    setCopySuccess(`Failed to connect to ${platform}`);
    setTimeout(() => setCopySuccess(''), 3000);
  } finally {
    setConnectingAccount(false);
    setShowAuthModal(false);
    setSelectedPlatform(null);
  }
};

// Disconnect platform
const disconnectPlatform = (accountId) => {
  setConnectedAccounts(prev => prev.filter(account => account.id !== accountId));
  setScheduledPosts(prev => prev.filter(post => 
    !post.platforms || !post.platforms.some(p => p.accountId === accountId)
  ));
  setCopySuccess('Account disconnected successfully');
  setTimeout(() => setCopySuccess(''), 3000);
};

// Schedule a post
const schedulePost = async () => {
  if (!newPost.content || !newPost.scheduledFor || !newPost.platforms.length) {
    return;
  }
  
  setSchedulingPost(true);
  
  try {
    const schedulePromises = newPost.platforms.map(async (platformName) => {
      const account = connectedAccounts.find(acc => acc.platform === platformName);
      
      const response = await fetch('/api/scheduler/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: platformName,
          content: newPost.content,
          scheduledTime: newPost.scheduledFor,
          accountHandle: account?.username
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        return {
          ...data.post,
          platformName,
          accountId: account?.id,
          title: newPost.title
        };
      }
      throw new Error(`Failed to schedule for ${platformName}`);
    });
    
    const scheduledResults = await Promise.all(schedulePromises);
    setScheduledPosts(prev => [...prev, ...scheduledResults]);
    
    // Reset form
    setNewPost({
      content: '',
      title: '',
      platforms: [],
      scheduledFor: '',
      contentSource: 'manual'
    });
    
    setActiveSchedulerTab('queue');
    setCopySuccess(`Post scheduled for ${newPost.platforms.length} platform(s)!`);
    setTimeout(() => setCopySuccess(''), 3000);
    
  } catch (error) {
    console.error('Scheduling failed:', error);
    setCopySuccess('Failed to schedule post');
    setTimeout(() => setCopySuccess(''), 3000);
  } finally {
    setSchedulingPost(false);
  }
};

// Cancel scheduled post
const cancelPost = (postId) => {
  setScheduledPosts(prev => prev.filter(post => post.id !== postId));
  setCopySuccess('Post cancelled successfully');
  setTimeout(() => setCopySuccess(''), 3000);
};

// Use content idea in scheduler
const useContentIdea = (idea) => {
  setNewPost(prev => ({
    ...prev,
    content: idea.script || idea.description,
    title: idea.title,
    contentSource: 'generated'
  }));
  setActiveTab('scheduler');
  setActiveSchedulerTab('schedule');
};

// Platform Icon Component
const PlatformIcon = ({ platform, className = "w-5 h-5" }) => {
  const platformIcons = {
    Instagram: Instagram,
    TikTok: Play,
    YouTube: Youtube,
    Twitter: Twitter
  };
  
  const Icon = platformIcons[platform] || Globe;
  
  const platformColors = {
    Instagram: 'text-pink-500',
    TikTok: 'text-black dark:text-white',
    YouTube: 'text-red-500',
    Twitter: 'text-blue-500'
  };
  
  return <Icon className={`${className} ${platformColors[platform] || 'text-gray-500'}`} />;
};
