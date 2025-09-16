import React, { useState } from 'react';
import VisualCalendarScheduler from '../components/VisualCalendarScheduler';
import MediaLibrary from '../components/MediaLibrary';

export default function CalendarApp() {
  const [darkMode, setDarkMode] = useState(false);
  const [currentView, setCurrentView] = useState('scheduler'); // 'scheduler' or 'media'
  
  const connectedAccounts = [
    { id: 'ig1', platform: 'instagram', username: '@yourbrand', connected: true }
  ];

  const handlePostCreated = (result) => {
    console.log('Post created:', result);
  };

  const handleMediaSelection = (media) => {
    console.log('Media selected:', media);
    // Switch back to scheduler and open create modal with selected media
    setCurrentView('scheduler');
  };

  return (
    <div className={`min-h-screen transition-colors ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Top Navigation */}
      <nav className={`border-b ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <h1 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Social Calendar Pro
              </h1>
              
              {/* View Toggle */}
              <div className={`flex rounded-lg border ${darkMode ? 'border-gray-600' : 'border-gray-200'}`}>
                <button
                  onClick={() => setCurrentView('scheduler')}
                  className={`px-4 py-2 rounded-l-lg transition-colors ${
                    currentView === 'scheduler' 
                      ? 'bg-purple-600 text-white' 
                      : darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  📅 Calendar
                </button>
                <button
                  onClick={() => setCurrentView('media')}
                  className={`px-4 py-2 rounded-r-lg transition-colors ${
                    currentView === 'media' 
                      ? 'bg-purple-600 text-white' 
                      : darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  🗂️ Media Library
                </button>
              </div>
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`px-3 py-2 rounded-lg transition-colors ${
                darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        {currentView === 'scheduler' ? (
          <VisualCalendarScheduler 
            darkMode={darkMode}
            connectedAccounts={connectedAccounts}
            onPostCreated={handlePostCreated}
          />
        ) : (
          <MediaLibrary 
            onSelectMedia={handleMediaSelection}
            darkMode={darkMode}
          />
        )}
      </main>
    </div>
  );
}