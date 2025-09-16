// 🚀 SOCIAL MEDIA SCHEDULER INTEGRATION v1.8.0
// ADD THESE TO YOUR EXISTING INDEX.JS FILE

// ===========================================
// 1. ADD THESE FUNCTIONS AFTER YOUR EXISTING FUNCTIONS
// ===========================================

// Scheduler Functions
const connectPlatform = async (platform) => {
  setConnectingAccount(true);
  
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
        connectedAt: data.connection.connectedAt
      }]);
      
      setCopySuccess(`Connected to ${platform}!`);
      setTimeout(() => setCopySuccess(''), 3000);
    }
  } catch (error) {
    setCopySuccess(`Failed to connect to ${platform}`);
    setTimeout(() => setCopySuccess(''), 3000);
  } finally {
    setConnectingAccount(false);
    setShowAuthModal(false);
  }
};

const schedulePost = async () => {
  if (!newPost.content || !newPost.scheduledFor || !newPost.platforms.length) return;
  
  setSchedulingPost(true);
  
  try {
    const results = await Promise.all(
      newPost.platforms.map(async (platformName) => {
        const response = await fetch('/api/scheduler/schedule', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            platform: platformName,
            content: newPost.content,
            scheduledTime: newPost.scheduledFor
          })
        });
        
        if (response.ok) {
          const data = await response.json();
          return { ...data.post, platformName, title: newPost.title };
        }
        throw new Error(`Failed for ${platformName}`);
      })
    );
    
    setScheduledPosts(prev => [...prev, ...results]);
    setNewPost({ content: '', title: '', platforms: [], scheduledFor: '', contentSource: 'manual' });
    setActiveSchedulerTab('queue');
    setCopySuccess(`Scheduled for ${newPost.platforms.length} platform(s)!`);
    setTimeout(() => setCopySuccess(''), 3000);
    
  } catch (error) {
    setCopySuccess('Scheduling failed');
    setTimeout(() => setCopySuccess(''), 3000);
  } finally {
    setSchedulingPost(false);
  }
};

const useContentIdea = (idea) => {
  setNewPost({
    content: idea.script || idea.description,
    title: idea.title,
    platforms: [],
    scheduledFor: '',
    contentSource: 'generated'
  });
  setActiveTab('scheduler');
  setActiveSchedulerTab('schedule');
};

const PlatformIcon = ({ platform, className = "w-5 h-5" }) => {
  const icons = { Instagram, TikTok: Play, YouTube: Youtube, Twitter };
  const Icon = icons[platform] || Globe;
  return <Icon className={className} />;
};

// ===========================================
// 2. ADD THIS MAIN SCHEDULER COMPONENT
// ===========================================

const SchedulerTabContent = () => (
  <div className="space-y-6">
    <div className="text-center mb-8">
      <h2 className={`text-2xl font-bold mb-4 flex items-center justify-center gap-3 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
        <Calendar className="text-purple-600" size={32} />
        🚀 Social Media Scheduler
      </h2>
      <p className={`text-lg ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
        Schedule and manage posts across all your social platforms
      </p>
    </div>

    {/* Tab Navigation */}
    <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b rounded-t-lg`}>
      <div className="flex space-x-8 px-6">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: Home },
          { id: 'connections', label: 'Connections', icon: Users },
          { id: 'schedule', label: 'Create Post', icon: Plus },
          { id: 'queue', label: 'Queue', icon: Calendar }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSchedulerTab(tab.id)}
            className={`flex items-center py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
              activeSchedulerTab === tab.id
                ? 'border-purple-500 text-purple-600'
                : `border-transparent ${darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`
            }`}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </button>
        ))}
      </div>
    </div>

    {/* Dashboard Tab */}
    {activeSchedulerTab === 