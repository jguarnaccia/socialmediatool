// components/YouTubeConnectButton.js
import { useState, useEffect } from 'react';

export default function YouTubeConnectButton({ onConnectionUpdate }) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [connectionData, setConnectionData] = useState(null);
  const [error, setError] = useState(null);

  // Check connection status on component mount
  useEffect(() => {
    checkConnectionStatus();
  }, []);

  const checkConnectionStatus = async () => {
    try {
      const response = await fetch('/api/oauth/youtube/status');
      if (response.ok) {
        const data = await response.json();
        if (data.connected) {
          setConnectionStatus('connected');
          setConnectionData(data.connection);
        } else {
          setConnectionStatus('disconnected');
        }
      }
    } catch (error) {
      console.error('Error checking YouTube connection:', error);
    }
  };

  const handleConnect = () => {
    setIsConnecting(true);
    setError(null);
    window.location.href = '/api/oauth/youtube';
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect your YouTube channel?')) {
      return;
    }

    try {
      const response = await fetch('/api/oauth/youtube/disconnect', {
        method: 'POST',
      });

      if (response.ok) {
        setConnectionStatus('disconnected');
        setConnectionData(null);
        if (onConnectionUpdate) {
          onConnectionUpdate('youtube', false);
        }
      }
    } catch (error) {
      console.error('Error disconnecting YouTube:', error);
      setError('Failed to disconnect YouTube channel');
    }
  };

  if (connectionStatus === 'connected') {
    return (
      <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </div>
          <div>
            <div className="font-semibold text-gray-900 dark:text-white">
              YouTube Connected
            </div>
            {connectionData && (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {connectionData.channel_title || connectionData.name}
                {connectionData.channel_subscriber_count && (
                  <span className="ml-2 text-red-600">
                    {formatSubscriberCount(connectionData.channel_subscriber_count)} subscribers
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
        <button
          onClick={handleDisconnect}
          className="px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
      {error && (
        <div className="mb-3 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-600 text-sm">
          {error}
        </div>
      )}
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-red-600" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </div>
          <div>
            <div className="font-semibold text-gray-900 dark:text-white">
              Connect YouTube
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Upload videos to your YouTube channel
            </div>
          </div>
        </div>
        
        <button
          onClick={handleConnect}
          disabled={isConnecting}
          className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isConnecting ? (
            <>
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.25"/>
                <path d="m12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" fill="none"/>
              </svg>
              Connecting...
            </>
          ) : (
            'Connect'
          )}
        </button>
      </div>
      
      <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded text-blue-800 dark:text-blue-200 text-sm">
        <div className="flex items-start gap-2">
          <svg className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
          </svg>
          <div>
            <div className="font-medium mb-1">Ready to Connect</div>
            <div>Click Connect to authorize access to your YouTube channel and start uploading videos.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper function to format subscriber count
function formatSubscriberCount(count) {
  const num = parseInt(count);
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}
