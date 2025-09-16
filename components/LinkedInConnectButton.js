// components/LinkedInConnectButton.js
import { useState, useEffect } from 'react';

export default function LinkedInConnectButton({ onConnectionUpdate }) {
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
      const response = await fetch('/api/oauth/linkedin/status');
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
      console.error('Error checking LinkedIn connection:', error);
    }
  };

  const handleConnect = () => {
    setIsConnecting(true);
    setError(null);
    window.location.href = '/api/oauth/linkedin';
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect your LinkedIn account?')) {
      return;
    }

    try {
      const response = await fetch('/api/oauth/linkedin/disconnect', {
        method: 'POST',
      });

      if (response.ok) {
        setConnectionStatus('disconnected');
        setConnectionData(null);
        if (onConnectionUpdate) {
          onConnectionUpdate('linkedin', false);
        }
      }
    } catch (error) {
      console.error('Error disconnecting LinkedIn:', error);
      setError('Failed to disconnect LinkedIn account');
    }
  };

  if (connectionStatus === 'connected') {
    return (
      <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#0A66C2] rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
          </div>
          <div>
            <div className="font-semibold text-gray-900 dark:text-white">
              LinkedIn Connected
            </div>
            {connectionData && (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {connectionData.name}
                {connectionData.organizations?.length > 0 && (
                  <span className="ml-2 text-blue-600">
                    +{connectionData.organizations.length} company page(s)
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
            <svg className="w-6 h-6 text-[#0A66C2]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
          </div>
          <div>
            <div className="font-semibold text-gray-900 dark:text-white">
              Connect LinkedIn
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Share posts to your profile and company pages
            </div>
          </div>
        </div>
        
        <button
          onClick={handleConnect}
          disabled={isConnecting}
          className="flex items-center gap-2 bg-[#0A66C2] text-white px-4 py-2 rounded-lg hover:bg-[#004182] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
    </div>
  );
}
