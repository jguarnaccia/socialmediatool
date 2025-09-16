// 🚀 COMPLETE Social Media Scheduler Component v1.8.0 - PART 2
// This continues from the previous file - append this to the Schedule Tab section

            className="bg-yellow-600 text-white py-2 px-4 rounded-lg hover:bg-yellow-700 transition-colors"
          >
            Connect Accounts
          </button>
        </div>
      ) : (
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-6`}>
          <div className="space-y-6">
            {/* Post Content */}
            <div>
              <label className="block text-sm font-medium mb-2">Post Content *</label>
              <textarea
                value={newPost.content}
                onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                rows={4}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                }`}
                placeholder="Write your post content here..."
              />
              <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {newPost.content.length} characters
              </p>
            </div>

            {/* Post Title */}
            <div>
              <label className="block text-sm font-medium mb-2">Post Title (Optional)</label>
              <input
                type="text"
                value={newPost.title}
                onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                }`}
                placeholder="Post title for organization..."
              />
            </div>

            {/* Platform Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">Platforms *</label>
              <div className="grid grid-cols-2 gap-3">
                {connectedAccounts.map(account => (
                  <label key={account.id} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newPost.platforms.includes(account.platform)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setNewPost({...newPost, platforms: [...newPost.platforms, account.platform]});
                        } else {
                          setNewPost({...newPost, platforms: newPost.platforms.filter(p => p !== account.platform)});
                        }
                      }}
                      className="mr-3"
                    />
                    <div className="flex items-center">
                      <PlatformIcon platform={account.platform} className="w-4 h-4 mr-2" />
                      <span>@{account.username}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Schedule Date/Time */}
            <div>
              <label className="block text-sm font-medium mb-2">Schedule For *</label>
              <input
                type="datetime-local"
                value={newPost.scheduledFor}
                min={new Date().toISOString().slice(0, 16)}
                onChange={(e) => setNewPost({...newPost, scheduledFor: e.target.value})}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                }`}
              />
            </div>

            {/* Schedule Button */}
            <button
              onClick={schedulePost}
              disabled={loading || !newPost.content || !newPost.scheduledFor || !newPost.platforms.length}
              className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Scheduling...' : 'Schedule Post'}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // QUEUE TAB
  const QueueTab = () => (
    <div className={`space-y-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Post Queue</h2>
        <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          {scheduledPosts.length} posts
        </span>
      </div>

      {scheduledPosts.length === 0 ? (
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-8 text-center`}>
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No Scheduled Posts</h3>
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
            Schedule your first post to get started!
          </p>
          <button
            onClick={() => setActiveSchedulerTab('schedule')}
            className="bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors"
          >
            Schedule Post
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {scheduledPosts.map(post => (
            <div key={post.id} className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-lg p-4`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-medium">{post.title || 'Untitled Post'}</h3>
                  <p className={`${darkMode ? 'text-gray-300' : 'text-gray-700'} mt-1 line-clamp-2`}>
                    {post.content}
                  </p>
                  <div className="flex items-center mt-3 space-x-4">
                    <div className="flex items-center">
                      {post.platforms.map(platform => (
                        <PlatformIcon key={platform} platform={platform} className="w-4 h-4 mr-1" />
                      ))}
                      <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {post.platforms.join(', ')}
                      </span>
                    </div>
                    <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      📅 {new Date(post.scheduledFor).toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <span className={`px-2 py-1 rounded text-xs ${
                    post.status === 'scheduled' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300' :
                    post.status === 'posted' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' :
                    'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
                  }`}>
                    {post.status}
                  </span>
                  {post.status === 'scheduled' && (
                    <button
                      onClick={() => cancelPost(post.id)}
                      className="text-red-500 hover:text-red-700 p-1"
                      title="Cancel post"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // MAIN RENDER
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Tab Navigation */}
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b`}>
        <div className="flex space-x-8 px-6">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Users },
            { id: 'connections', label: 'Connections', icon: Users },
            { id: 'schedule', label: 'Schedule', icon: Plus },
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

      {/* Tab Content */}
      <div className="p-6">
        {activeSchedulerTab === 'dashboard' && <DashboardTab />}
        {activeSchedulerTab === 'connections' && <ConnectionsTab />}
        {activeSchedulerTab === 'schedule' && <ScheduleTab />}
        {activeSchedulerTab === 'queue' && <QueueTab />}
      </div>
    </div>
  );
};

export default SocialMediaScheduler;

// 🎉 THAT'S IT! 
// This is your complete Social Media Scheduler component.
// Copy BOTH parts (from the previous file and this one) into:
// components/SocialMediaScheduler.js
