import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, Instagram, Users, BarChart3, Settings, Trash2, Edit3, RefreshCw, CheckCircle, AlertCircle, Upload, Play, Youtube, Twitter, Linkedin, Facebook } from 'lucide-react';
import InstagramPostCreator from './InstagramPostCreator';
import VisualCalendarScheduler from './VisualCalendarScheduler';

const SocialMediaScheduler = ({ darkMode = false }) => {
  const [activeTab, setActiveTab] = useState('connect');
  const [connectedAccounts, setConnectedAccounts] = useState([]);
  const [scheduledPosts, setScheduledPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load connected accounts on component mount
  useEffect(() => {
    loadConnectedAccounts();
    loadScheduledPosts();
  }, []);

  // API Functions
  const loadConnectedAccounts = async () => {
    try {
      const response = await fetch('/api/social-auth/accounts');
      const data = await response.json();
      console.log('📱 SocialMediaScheduler - API Response:', data);
      if (data.success) {
        console.log('✅ Connected accounts loaded:', data.accounts);
        setConnectedAccounts(data.accounts || []);
      }
    } catch (err) {
      console.error('Failed to load accounts:', err);
    }
  };

  const loadScheduledPosts = async () => {
    try {
      const response = await fetch('/api/social-auth/posts');
      const data = await response.json();
      if (data.success) {
        setScheduledPosts(data.posts || []);
      }
    } catch (err) {
      console.error('Failed to load posts:', err);
    }
  };

  const handleConnectAccount = async (platform) => {
    setIsLoading(true);
    try {
      // Get OAuth URL from backend
      const response = await fetch('/api/social-auth/urls');
      const data = await response.json();
      
      if (data.success && data.urls[platform]) {
        // Open OAuth window
        const width = 500;
        const height = 700;
        const left = window.innerWidth / 2 - width / 2;
        const top = window.innerHeight / 2 - height / 2;
        
        const authWindow = window.open(
          data.urls[platform].url,
          'oauth',
          `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
        );

        // Listen for OAuth completion
        const checkClosed = setInterval(() => {
          if (authWindow.closed) {
            clearInterval(checkClosed);
            setIsLoading(false);
            // Reload accounts after OAuth
            setTimeout(() => {
              loadConnectedAccounts();
              setSuccess(`${platform} account connected successfully!`);
              setTimeout(() => setSuccess(''), 3000);
            }, 1000);
          }
        }, 1000);
      } else {
        throw new Error('OAuth URL not available');
      }
    } catch (err) {
      setError(`Failed to connect ${platform} account: ${err.message}`);
      setIsLoading(false);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDisconnectAccount = async (accountId) => {
    try {
      const response = await fetch(`/api/social-auth/accounts/${accountId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setConnectedAccounts(prev => prev.filter(acc => acc.id !== accountId));
        setSuccess('Account disconnected successfully!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch {
      setError('Failed to disconnect account');
      setTimeout(() => setError(''), 3000);
    }
  };

  // Platform configuration
  const platforms = [
    {
      id: 'instagram',
      name: 'Instagram',
      icon: Instagram,
      color: 'from-purple-500 via-pink-500 to-orange-500',
      description: 'Schedule posts and stories'
    },
    {
      id: 'facebook',
      name: 'Facebook',
      icon: Facebook,
      color: 'from-blue-600 to-blue-700',
      description: 'Share to your Facebook page'
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      icon: Play,
      color: 'from-black to-gray-800',
      description: 'Upload and schedule videos'
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      icon: Linkedin,
      color: 'from-blue-700 to-blue-800',
      description: 'Professional networking posts'
    },
    {
      id: 'youtube',
      name: 'YouTube',
      icon: Youtube,
      color: 'from-red-600 to-red-700',
      description: 'Upload and schedule videos'
    }
  ];

  // Connect Accounts Tab
  const ConnectAccountsTab = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Connect Your Social Media Accounts
        </h2>
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} mb-8`}>
          Connect your social media platforms to start scheduling content
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {platforms.map(platform => {
          const connectedAccount = connectedAccounts.find(acc => 
            acc.platform.toLowerCase() === platform.id || acc.platform === platform.id.toUpperCase()
          );
          const Icon = platform.icon;

          return (
            <div key={platform.id} className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6 transition-all hover:shadow-lg`}>
              <div className="flex items-center space-x-4 mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br ${platform.color} rounded-full flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {platform.name}
                  </h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    {platform.description}
                  </p>
                </div>
              </div>
              
              {connectedAccount ? (
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-green-600 font-medium">Connected</span>
                  </div>
                  {connectedAccount.username && (
                    <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      @{connectedAccount.username}
                    </div>
                  )}
                  <button
                    onClick={() => handleDisconnectAccount(connectedAccount.id)}
                    className={`text-sm text-red-600 hover:text-red-700 transition-colors`}
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleConnectAccount(platform.id)}
                  disabled={isLoading}
                  className={`w-full bg-gradient-to-r ${platform.color} text-white py-3 px-4 rounded-lg hover:shadow-lg transition-all disabled:opacity-50 font-medium`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Connecting...</span>
                    </div>
                  ) : `Connect ${platform.name}`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* OAuth Setup Requirements */}
      <div className={`mt-8 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-blue-50 border-blue-200'} border rounded-xl p-6`}>
        <h3 className={`text-lg font-semibold mb-3 ${darkMode ? 'text-white' : 'text-blue-900'}`}>
          Setup Requirements
        </h3>
        <div className={`text-sm space-y-2 ${darkMode ? 'text-gray-300' : 'text-blue-800'}`}>
          <p><strong>Instagram & Facebook:</strong> Require Business accounts linked to Facebook Page</p>
          <p><strong>TikTok:</strong> Business account with API access approved</p>
          <p><strong>LinkedIn:</strong> Company page admin access required</p>
          <p><strong>YouTube:</strong> Channel must be linked to Google account</p>
        </div>
      </div>
    </div>
  );

  // Visual Calendar Tab
  const VisualCalendarTab = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Visual Calendar Scheduler
        </h2>
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} mb-8`}>
          Plan and schedule your content across all platforms
        </p>
      </div>

      <VisualCalendarScheduler 
        darkMode={darkMode} 
        connectedAccounts={connectedAccounts}
        onPostCreated={(result) => {
          setSuccess(`${result.message} Post ID: ${result.postId}`);
          loadScheduledPosts();
          setTimeout(() => setSuccess(''), 5000);
        }}
      />
    </div>
  );

  // Create Post tab function removed - focusing on working features

  // Setup Guide Tab
  const SetupGuideTab = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Platform Setup Guide
        </h2>
        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} mb-8`}>
          Step-by-step instructions to connect each platform
        </p>
      </div>

      <div className="space-y-6">
        {/* Instagram Setup */}
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-full flex items-center justify-center">
              <Instagram className="w-5 h-5 text-white" />
            </div>
            <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Instagram Business Setup
            </h3>
          </div>
          <div className={`text-sm space-y-2 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            <p>1. Convert your Instagram account to a Business account</p>
            <p>2. Link it to your Facebook Page "Empire Results Test"</p>
            <p>3. Ensure Instagram products are added to your Facebook App</p>
            <p>4. Click "Connect Instagram" above to authorize</p>
          </div>
        </div>

        {/* Facebook Setup */}
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center">
              <Facebook className="w-5 h-5 text-white" />
            </div>
            <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Facebook Page Setup
            </h3>
          </div>
          <div className={`text-sm space-y-2 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            <p>1. Ensure you have admin access to "Empire Results Test" Facebook Page</p>
            <p>2. Add the Facebook App to your page</p>
            <p>3. Grant necessary permissions for posting</p>
            <p>4. Click "Connect Facebook" to authorize</p>
          </div>
        </div>

        {/* Other Platforms */}
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-6`}>
          <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Additional Platforms
          </h3>
          <div className={`text-sm space-y-3 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            <div>
              <strong>TikTok:</strong> Requires TikTok for Business account with approved API access
            </div>
            <div>
              <strong>LinkedIn:</strong> Requires company page admin permissions
            </div>
            <div>
              <strong>YouTube:</strong> Requires channel linked to Google account with upload permissions
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} p-4`}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className={`text-3xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Social Media Scheduler
          </h1>
          <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Professional multi-platform scheduling solution
          </p>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span className="text-red-800 font-medium">{error}</span>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-100 border border-green-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-green-800 font-medium">{success}</span>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className={`flex flex-wrap gap-1 mb-8 p-1 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
          <button
            onClick={() => setActiveTab('connect')}
            className={`flex items-center space-x-2 px-4 py-3 rounded-lg transition-all font-medium ${
              activeTab === 'connect'
                ? 'bg-blue-600 text-white shadow-md'
                : darkMode
                  ? 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  : 'text-gray-600 hover:bg-white hover:text-gray-900'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Connect Accounts</span>
          </button>
          
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center space-x-2 px-4 py-3 rounded-lg transition-all font-medium ${
              activeTab === 'calendar'
                ? 'bg-blue-600 text-white shadow-md'
                : darkMode
                  ? 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  : 'text-gray-600 hover:bg-white hover:text-gray-900'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Visual Calendar</span>
          </button>
          
          {/* Create Post tab removed - focusing on working features */}
          
          <button
            onClick={() => setActiveTab('setup')}
            className={`flex items-center space-x-2 px-4 py-3 rounded-lg transition-all font-medium ${
              activeTab === 'setup'
                ? 'bg-blue-600 text-white shadow-md'
                : darkMode
                  ? 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  : 'text-gray-600 hover:bg-white hover:text-gray-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Setup Guide</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="transition-all duration-300">
          {activeTab === 'connect' && <ConnectAccountsTab />}
          {activeTab === 'calendar' && <VisualCalendarTab />}
          {/* Create Post tab content removed - focusing on working features */}
          {activeTab === 'setup' && <SetupGuideTab />}
        </div>
      </div>
    </div>
  );
};

export default SocialMediaScheduler;