import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { 
  ChevronLeft, ChevronRight, Plus, Calendar, Search, List, Image, 
  Clock, MapPin, Edit, Trash2, X, Upload, Instagram, Facebook, 
  Youtube, Linkedin, Video, FileText, Camera, Play
} from 'lucide-react';
import InstagramPostCreator from './InstagramPostCreator';
import MediaLibrary from './MediaLibrary';

const VisualCalendarScheduler = ({ isDarkMode = false }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [scheduledPosts, setScheduledPosts] = useState([]);
  const [showPostCreator, setShowPostCreator] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [selectedPostType, setSelectedPostType] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [activeTab, setActiveTab] = useState('calendar');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [showMediaLibrary, setShowMediaLibrary] = useState(false);
  const [showPostTypeModal, setShowPostTypeModal] = useState(false);
  const [platformFilter, setPlatformFilter] = useState('all');
  const [viewMode, setViewMode] = useState('month');

  // 🎯 SOLUTION: Multiple close mechanisms for modal
  const closeModal = () => {
    console.log('🎯 Closing modal via parent');
    setShowPostCreator(false);
    setEditingPost(null);
    setSelectedDate(null);
    setSelectedPlatform(null);
    setSelectedPostType(null);
  };
  
  useEffect(() => {
    // Custom event listener
    const handleModalClose = (event) => {
      if (event.detail.modalType === 'postCreator') {
        console.log('🎯 Custom modal close event received');
        closeModal();
      }
    };
    
    // Expose close function globally as fallback
    window.closePostCreatorModal = closeModal;

    window.addEventListener('modalClose', handleModalClose);
    
    return () => {
      window.removeEventListener('modalClose', handleModalClose);
      delete window.closePostCreatorModal;
    };
  }, []);

  // 🚀 Platform configuration with post types - The core enhancement!
  const PLATFORM_CONFIG = {
    instagram: {
      name: 'Instagram',
      icon: Instagram,
      color: 'pink',
      postTypes: [
        { id: 'post', label: 'Post', icon: Image, description: 'Standard photo/carousel post' },
        { id: 'story', label: 'Story', icon: Camera, description: '24-hour temporary content' },
        { id: 'reel', label: 'Reel', icon: Video, description: 'Short-form video content' }
      ]
    },
    facebook: {
      name: 'Facebook',
      icon: Facebook,
      color: 'blue',
      postTypes: [
        { id: 'post', label: 'Post', icon: Image, description: 'Standard post on timeline' },
        { id: 'story', label: 'Story', icon: Camera, description: '24-hour story content' },
        { id: 'reel', label: 'Reel', icon: Video, description: 'Short-form video content' }
      ]
    },
    tiktok: {
      name: 'TikTok',
      icon: Video,
      color: 'black',
      postTypes: [
        { id: 'video', label: 'Video', icon: Video, description: 'Short-form vertical video' }
      ]
    },
    youtube: {
      name: 'YouTube',
      icon: Youtube,
      color: 'red',
      postTypes: [
        { id: 'video', label: 'Video', icon: Play, description: 'Long-form video content' },
        { id: 'short', label: 'Short', icon: Video, description: 'Short-form vertical video' }
      ]
    },
    linkedin: {
      name: 'LinkedIn',
      icon: Linkedin,
      color: 'indigo',
      postTypes: [
        { id: 'post', label: 'Post', icon: Image, description: 'Professional post or update' },
        { id: 'article', label: 'Article', icon: FileText, description: 'Long-form professional article' }
      ]
    }
  };

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const today = new Date();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getPostsForDate = (date) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
    const postsForDate = scheduledPosts.filter(post => post.scheduledDate === dateStr);
    
    // Apply platform filter
    if (platformFilter === 'all') {
      return postsForDate;
    }
    return postsForDate.filter(post => post.platform === platformFilter);
  };

  const handleCreatePost = (date = null, platform = null, postType = null, fullDate = null) => {
    if (platform && postType) {
      setSelectedDate(date);
      setSelectedPlatform(platform);
      setSelectedPostType(postType);
      setShowPostCreator(true);
    } else {
      // Use fullDate for week view, date for month view
      if (fullDate) {
        setCurrentDate(fullDate); // Update current date to clicked date
        setSelectedDate(fullDate.getDate());
      } else {
        setSelectedDate(date);
      }
      setShowPostTypeModal(true);
    }
  };

  const handlePostTypeSelection = (platform, postType) => {
    console.log('🎯 Platform/PostType selected:', { platform, postType });
    setSelectedPlatform(platform);
    setSelectedPostType(postType);
    setShowPostTypeModal(false);
    setShowPostCreator(true);
    console.log('🚀 About to show InstagramPostCreator');
  };

  const handleSavePost = (postData) => {
    const enhancedPostData = {
      ...postData,
      platform: selectedPlatform,
      postType: selectedPostType,
      id: editingPost?.id || Date.now().toString(),
      createdAt: new Date().toISOString(),
      status: 'scheduled'
    };

    if (editingPost) {
      setScheduledPosts(prev => prev.map(post => 
        post.id === editingPost.id ? enhancedPostData : post
      ));
      setEditingPost(null);
    } else {
      setScheduledPosts(prev => [...prev, enhancedPostData]);
    }
    
    setShowPostCreator(false);
    setSelectedDate(null);
    setSelectedPlatform(null);
    setSelectedPostType(null);
  };

  const handleEditPost = (post) => {
    setEditingPost(post);
    setSelectedPlatform(post.platform);
    setSelectedPostType(post.postType);
    setShowPostCreator(true);
  };

  const handleDeletePost = (postId) => {
    setScheduledPosts(prev => prev.filter(post => post.id !== postId));
  };

  const getPostTypeIcon = (platform, postType) => {
    const config = PLATFORM_CONFIG[platform];
    const postTypeConfig = config?.postTypes.find(pt => pt.id === postType);
    return postTypeConfig?.icon || Image;
  };

  const getPostTypeLabel = (platform, postType) => {
    const config = PLATFORM_CONFIG[platform];
    const postTypeConfig = config?.postTypes.find(pt => pt.id === postType);
    return postTypeConfig?.label || 'Post';
  };

  const getPlatformColors = (platform) => {
    const colorMap = {
      instagram: { 
        bg: isDarkMode ? 'bg-pink-900' : 'bg-pink-100', 
        text: isDarkMode ? 'text-pink-200' : 'text-pink-800',
        hover: isDarkMode ? 'hover:bg-pink-800' : 'hover:bg-pink-200'
      },
      facebook: { 
        bg: isDarkMode ? 'bg-blue-900' : 'bg-blue-100', 
        text: isDarkMode ? 'text-blue-200' : 'text-blue-800',
        hover: isDarkMode ? 'hover:bg-blue-800' : 'hover:bg-blue-200'
      },
      tiktok: { 
        bg: isDarkMode ? 'bg-gray-800' : 'bg-gray-200', 
        text: isDarkMode ? 'text-gray-200' : 'text-gray-800',
        hover: isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-300'
      },
      youtube: { 
        bg: isDarkMode ? 'bg-red-900' : 'bg-red-100', 
        text: isDarkMode ? 'text-red-200' : 'text-red-800',
        hover: isDarkMode ? 'hover:bg-red-800' : 'hover:bg-red-200'
      },
      linkedin: { 
        bg: isDarkMode ? 'bg-indigo-900' : 'bg-indigo-100', 
        text: isDarkMode ? 'text-indigo-200' : 'text-indigo-800',
        hover: isDarkMode ? 'hover:bg-indigo-800' : 'hover:bg-indigo-200'
      }
    };
    return colorMap[platform] || colorMap.instagram;
  };

  const filteredPosts = scheduledPosts.filter(post => {
    const matchesSearch = post.caption?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesPlatform = filterPlatform === 'all' || post.platform === filterPlatform;
    return matchesSearch && matchesPlatform;
  });

  const renderPostTypeModal = () => (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setShowPostTypeModal(false);
        }
      }}
    >
      <div className={`max-w-4xl w-full mx-4 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto ${
        isDarkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'
      }`}>
        <div className={`p-6 border-b ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex justify-between items-center">
            <div>
              <h2 className={`text-2xl font-bold ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                Create New Post
              </h2>
              <p className={`text-sm ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Choose a platform and post type to get started
              </p>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('🚪 Closing Post Type Modal');
                setShowPostTypeModal(false);
              }}
              className={`p-2 rounded-lg transition-colors hover:scale-110 ${
                isDarkMode 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid gap-6">
            {Object.entries(PLATFORM_CONFIG).map(([platformId, platform]) => (
              <div key={platformId} className={`border rounded-xl p-6 ${
                isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200'
              }`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 rounded-lg ${getPlatformColors(platformId).bg}`}>
                    <platform.icon className={`w-6 h-6 ${getPlatformColors(platformId).text}`} />
                  </div>
                  <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {platform.name}
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {platform.postTypes.map(postType => (
                    <button
                      key={postType.id}
                      onClick={() => handlePostTypeSelection(platformId, postType.id)}
                      className={`p-4 rounded-lg border text-left transition-all duration-200 hover:shadow-md ${
                        isDarkMode 
                          ? 'border-gray-600 hover:border-blue-500 hover:bg-gray-700' 
                          : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <postType.icon className={`w-5 h-5 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                        <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {postType.label}
                        </span>
                      </div>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {postType.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Week view helper functions
  const getWeekDays = () => {
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    startOfWeek.setDate(currentDate.getDate() - day);
    
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      weekDays.push(date);
    }
    return weekDays;
  };

  // Week navigation functions
  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  // Get week range display
  const getWeekRange = () => {
    const weekDays = getWeekDays();
    const startDate = weekDays[0];
    const endDate = weekDays[6];
    
    const startMonth = monthNames[startDate.getMonth()];
    const endMonth = monthNames[endDate.getMonth()];
    const startYear = startDate.getFullYear();
    const endYear = endDate.getFullYear();
    
    if (startDate.getMonth() === endDate.getMonth() && startYear === endYear) {
      return `${startMonth} ${startDate.getDate()}-${endDate.getDate()}, ${startYear}`;
    } else if (startYear === endYear) {
      return `${startMonth} ${startDate.getDate()} - ${endMonth} ${endDate.getDate()}, ${startYear}`;
    } else {
      return `${startMonth} ${startDate.getDate()}, ${startYear} - ${endMonth} ${endDate.getDate()}, ${endYear}`;
    }
  };

  const renderWeekView = () => {
    const weekDays = getWeekDays();
    const today = new Date();
    
    return (
      <div className="grid grid-cols-7 gap-4">
        {weekDays.map((date, index) => {
          const isToday = today.toDateString() === date.toDateString();
          const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
          const posts = scheduledPosts.filter(post => post.scheduledDate === dateStr);
          const filteredPosts = platformFilter === 'all' ? posts : posts.filter(post => post.platform === platformFilter);
          
          return (
            <div key={index} className={`border rounded-xl p-4 min-h-32 cursor-pointer transition-all duration-200 hover:shadow-lg ${
              isDarkMode ? 'border-gray-700 bg-gray-800 hover:bg-gray-750' : 'border-gray-200 bg-white hover:bg-gray-50'
            } ${
              isToday ? (isDarkMode ? 'ring-2 ring-blue-500 bg-blue-900 bg-opacity-20' : 'ring-2 ring-blue-500 bg-blue-50') : ''
            }`}
            onClick={() => handleCreatePost(date.getDate(), null, null, date)}
            >
              <div className={`text-center mb-3 ${
                isToday ? (isDarkMode ? 'text-blue-300' : 'text-blue-700') : (isDarkMode ? 'text-gray-300' : 'text-gray-700')
              }`}>
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][index]}
                </div>
                <div className={`text-2xl font-bold mt-1 ${
                  isToday ? 'w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm mx-auto' : ''
                }`}>
                  {date.getDate()}
                </div>
              </div>
              
              <div className="space-y-2">
                {filteredPosts.slice(0, 3).map((post) => {
                  const colors = getPlatformColors(post.platform);
                  const PostTypeIcon = getPostTypeIcon(post.platform, post.postType);
                  
                  return (
                    <div key={post.id} 
                         onClick={(e) => {
                           e.stopPropagation();
                           handleEditPost(post);
                         }}
                         className={`text-xs p-2 rounded-lg cursor-pointer transition-all ${
                           colors.bg} ${colors.text} ${colors.hover}`}>
                      <div className="flex items-center gap-1 mb-1">
                        <PostTypeIcon className="w-3 h-3" />
                        <span className="font-medium text-xs">{getPostTypeLabel(post.platform, post.postType)}</span>
                        {post.scheduledTime && (
                          <span className="text-xs opacity-75 ml-auto">{post.scheduledTime}</span>
                        )}
                      </div>
                      <div className="truncate text-xs">
                        {post.caption?.length > 25 ? post.caption.substring(0, 25) + '...' : post.caption || 'No caption'}
                      </div>
                    </div>
                  );
                })}
                {filteredPosts.length > 3 && (
                  <div className={`text-xs p-2 rounded-lg text-center ${
                    isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                  }`}>
                    +{filteredPosts.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };
  const renderCalendar = () => {
    const days = [];
    
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="aspect-square"></div>);
    }

    for (let date = 1; date <= daysInMonth; date++) {
      const posts = getPostsForDate(date);
      const isToday = today.getDate() === date && 
                     today.getMonth() === currentDate.getMonth() && 
                     today.getFullYear() === currentDate.getFullYear();

      days.push(
        <div key={date} 
             className={`aspect-square border relative p-2 cursor-pointer transition-all duration-200 group ${
               isDarkMode ? 'border-gray-700 hover:border-gray-600 hover:bg-gray-800' : 'border-gray-200 hover:border-gray-300 hover:bg-blue-50'
             } ${
               isToday 
                 ? (isDarkMode 
                     ? 'ring-2 ring-blue-500 bg-blue-900 bg-opacity-20 border-blue-600' 
                     : 'ring-2 ring-blue-500 bg-blue-50 border-blue-300')
                 : ''
             } hover:shadow-md hover:scale-[1.02] rounded-lg`}
             onClick={() => handleCreatePost(date)}>
          
          {/* Date Number with Enhanced Styling */}
          <div className={`text-sm font-semibold mb-2 flex items-center justify-between ${
            isToday 
              ? (isDarkMode ? 'text-blue-300' : 'text-blue-700')
              : (isDarkMode ? 'text-gray-300' : 'text-gray-700')
          }`}>
            <span className={`${
              isToday 
                ? 'w-7 h-7 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-md'
                : ''
            }`}>
              {date}
            </span>
            
            {/* Today Badge */}
            {isToday && (
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                isDarkMode ? 'bg-blue-600 text-blue-100' : 'bg-blue-100 text-blue-700'
              }`}>
                Today
              </span>
            )}
          </div>

          {/* Posts Container with Better Spacing */}
          <div className="space-y-1.5 h-20 overflow-hidden">
            {posts.slice(0, 2).map((post) => {
              const colors = getPlatformColors(post.platform);
              const PostTypeIcon = getPostTypeIcon(post.platform, post.postType);
              
              return (
                <div key={post.id} 
                     onClick={(e) => {
                       e.stopPropagation();
                       handleEditPost(post);
                     }}
                     className={`text-xs p-2 rounded-lg cursor-pointer transition-all duration-200 transform hover:scale-105 ${
                       colors.bg} ${colors.text} ${colors.hover} shadow-sm hover:shadow-md`}>
                  <div className="flex items-center gap-1.5 mb-1">
                    <PostTypeIcon className="w-3 h-3 flex-shrink-0" />
                    <span className="font-medium truncate text-xs">
                      {getPostTypeLabel(post.platform, post.postType)}
                    </span>
                    {/* Time Indicator */}
                    {post.scheduledTime && (
                      <span className={`text-xs opacity-75 ml-auto ${
                        isDarkMode ? 'text-gray-300' : 'text-gray-600'
                      }`}>
                        {post.scheduledTime}
                      </span>
                    )}
                  </div>
                  <div className="truncate text-xs leading-tight">
                    {post.caption?.length > 20 ? post.caption.substring(0, 20) + '...' : post.caption || 'No caption'}
                  </div>
                </div>
              );
            })}
            
            {/* More Posts Indicator */}
            {posts.length > 2 && (
              <div className={`text-xs p-2 rounded-lg text-center transition-colors ${
                isDarkMode 
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
                <div className="flex items-center justify-center gap-1">
                  <Plus className="w-3 h-3" />
                  <span className="font-medium">{posts.length - 2} more</span>
                </div>
              </div>
            )}
          </div>

          {/* Enhanced Add Post Indicator */}
          <div className={`absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-all duration-200 transform group-hover:scale-110 ${
            isDarkMode ? 'text-blue-400' : 'text-blue-500'
          }`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
              isDarkMode ? 'bg-blue-600 bg-opacity-20' : 'bg-blue-100'
            } shadow-md`}>
              <Plus className="w-3 h-3" />
            </div>
          </div>

          {/* Post Count Badge */}
          {posts.length > 0 && (
            <div className={`absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shadow-md ${
              posts.length >= 3
                ? (isDarkMode ? 'bg-green-600 text-white' : 'bg-green-500 text-white')
                : posts.length === 2
                ? (isDarkMode ? 'bg-yellow-600 text-white' : 'bg-yellow-500 text-white')
                : (isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white')
            }`}>
              {posts.length}
            </div>
          )}
        </div>
      );
    }

    return days;
  };

  const renderListView = () => (
    <div className="space-y-4">
      {filteredPosts.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className={`w-16 h-16 mx-auto mb-4 ${
            isDarkMode ? 'text-gray-600' : 'text-gray-400'
          }`} />
          <p className={`text-lg font-medium mb-2 ${
            isDarkMode ? 'text-gray-400' : 'text-gray-500'
          }`}>
            No scheduled posts yet
          </p>
          <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            Create your first post to get started
          </p>
        </div>
      ) : (
        filteredPosts.map(post => {
          const colors = getPlatformColors(post.platform);
          const PostTypeIcon = getPostTypeIcon(post.platform, post.postType);
          const platformConfig = PLATFORM_CONFIG[post.platform];
          
          return (
            <div key={post.id} 
                 className={`border rounded-lg p-4 transition-all duration-200 hover:shadow-md ${
                   isDarkMode 
                     ? 'border-gray-700 bg-gray-800 hover:bg-gray-750' 
                     : 'border-gray-200 bg-white hover:bg-gray-50'
                 }`}>
              
              <div className="flex items-start gap-4">
                {post.selectedMedia && (
                  <div className="w-16 h-16 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                    {post.selectedMedia.type?.startsWith('image/') ? (
                      <img src={post.selectedMedia.url} alt={post.selectedMedia.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className={`w-full h-full flex items-center justify-center ${
                        isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                      }`}>
                        <PostTypeIcon className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded ${colors.bg} ${colors.text}`}>
                      {platformConfig && <platformConfig.icon className="w-3 h-3" />}
                      {platformConfig?.name}
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded ${
                      isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                    }`}>
                      <PostTypeIcon className="w-3 h-3" />
                      {getPostTypeLabel(post.platform, post.postType)}
                    </span>
                    <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      <Clock className="w-3 h-3 inline mr-1" />
                      {post.scheduledDate} at {post.scheduledTime}
                    </span>
                  </div>

                  <p className={`text-sm mb-2 line-clamp-2 ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    {post.caption}
                  </p>

                  {post.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {post.tags.slice(0, 3).map(tag => (
                        <span key={tag} 
                              className={`inline-flex items-center px-2 py-0.5 text-xs rounded ${
                                isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                              }`}>
                          #{tag}
                        </span>
                      ))}
                      {post.tags.length > 3 && (
                        <span className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                          +{post.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {post.location && (
                    <p className={`text-xs flex items-center gap-1 ${
                      isDarkMode ? 'text-gray-500' : 'text-gray-500'
                    }`}>
                      <MapPin className="w-3 h-3" />
                      {post.location}
                    </p>
                  )}
                </div>

                <div className="flex gap-1">
                  <button onClick={() => handleEditPost(post)}
                          className={`p-2 rounded-lg transition-colors ${
                            isDarkMode 
                              ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                          }`}>
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDeletePost(post.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            isDarkMode 
                              ? 'text-red-400 hover:text-red-300 hover:bg-red-900' 
                              : 'text-red-500 hover:text-red-600 hover:bg-red-50'
                          }`}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Enhanced Header - Phase 1 */}
      <div className={`${isDarkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border-b`}>
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Main Header Section */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-6">
            
            {/* Left: Title and Description */}
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-12 h-12 bg-gradient-to-tr from-purple-500 via-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className={`text-3xl font-bold tracking-tight ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Content Calendar
                  </h1>
                  <p className={`text-base ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    Schedule, preview, and manage your content across all platforms
                  </p>
                </div>
              </div>
              
              {/* Platform Icons Row */}
              <div className="flex items-center gap-4">
                <span className={`text-sm font-medium ${
                  isDarkMode ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Supported Platforms:
                </span>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Instagram className="w-5 h-5 text-pink-500" />
                    <span className={`text-sm ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      Instagram
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Facebook className="w-5 h-5 text-blue-500" />
                    <span className={`text-sm ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      Facebook
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Youtube className="w-5 h-5 text-red-500" />
                    <span className={`text-sm ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      YouTube
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Linkedin className="w-5 h-5 text-indigo-500" />
                    <span className={`text-sm ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      LinkedIn
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Video className="w-5 h-5 text-gray-700" />
                    <span className={`text-sm ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      TikTok
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Stats and Create Button */}
            <div className="flex items-center gap-6">
              
              {/* Quick Stats */}
              <div className="hidden lg:flex items-center gap-6">
                <div className={`px-4 py-3 rounded-xl ${
                  isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'
                } border`}>
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      {scheduledPosts.length}
                    </div>
                    <div className={`text-sm ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      Scheduled Posts
                    </div>
                  </div>
                </div>
                
                <div className={`px-4 py-3 rounded-xl ${
                  isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'
                } border`}>
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      {[...new Set(scheduledPosts.map(post => post.platform))].length}
                    </div>
                    <div className={`text-sm ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      Active Platforms
                    </div>
                  </div>
                </div>
              </div>

              {/* Simplified Create Post Button */}
              <button
                onClick={() => handleCreatePost()}
                className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 group"
              >
                <div className="w-5 h-5 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <Plus className="w-3 h-3" />
                </div>
                <span>Create Post</span>
                <div className="w-2 h-2 bg-white bg-opacity-30 rounded-full group-hover:bg-opacity-50 transition-all"></div>
              </button>
            </div>
          </div>

          {/* Mobile Stats Row */}
          <div className="lg:hidden flex items-center justify-center gap-4 mb-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className={`flex-1 text-center px-4 py-3 rounded-xl ${
              isDarkMode ? 'bg-gray-800' : 'bg-gray-50'
            }`}>
              <div className={`text-xl font-bold ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                {scheduledPosts.length}
              </div>
              <div className={`text-sm ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Scheduled Posts
              </div>
            </div>
            
            <div className={`flex-1 text-center px-4 py-3 rounded-xl ${
              isDarkMode ? 'bg-gray-800' : 'bg-gray-50'
            }`}>
              <div className={`text-xl font-bold ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                {[...new Set(scheduledPosts.map(post => post.platform))].length}
              </div>
              <div className={`text-sm ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Active Platforms
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1">
            {[
              { key: 'calendar', label: 'Calendar', icon: Calendar },
              { key: 'media', label: 'Media Library', icon: Image },
              { key: 'list', label: 'List View', icon: List }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-3 rounded-t-lg font-medium transition-colors ${
                  activeTab === tab.key
                    ? (isDarkMode ? 'bg-gray-800 text-white border-b-2 border-blue-500' : 'bg-white text-gray-900 border-b-2 border-blue-500')
                    : (isDarkMode ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100')
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      {activeTab !== 'calendar' && (
        <div className={`border-b ${isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'}`}>
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className={`w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 ${
                  isDarkMode ? 'text-gray-400' : 'text-gray-400'
                }`} />
                <input
                  type="text"
                  placeholder="Search posts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
              </div>
              
              <select
                value={filterPlatform}
                onChange={(e) => setFilterPlatform(e.target.value)}
                className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  isDarkMode 
                    ? 'bg-gray-800 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                <option value="all">All Platforms</option>
                <option value="instagram">Instagram</option>
                <option value="facebook">Facebook</option>
                <option value="tiktok">TikTok</option>
                <option value="youtube">YouTube</option>
                <option value="linkedin">LinkedIn</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'calendar' && (
          <div className="space-y-6">
            {/* Enhanced Calendar Navigation */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    if (viewMode === 'month') {
                      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
                    } else {
                      goToPreviousWeek();
                    }
                  }}
                  className={`p-3 rounded-xl transition-all duration-200 hover:scale-110 ${
                    isDarkMode 
                      ? 'text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                
                <div className="flex items-center gap-3">
                  <h2 className={`text-3xl font-bold ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    {viewMode === 'month' 
                      ? `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`
                      : getWeekRange()
                    }
                  </h2>
                  
                  {/* Month/Year Quick Selectors - Only show in month view */}
                  {viewMode === 'month' && (
                    <div className="flex items-center gap-2">
                      <select
                        value={currentDate.getMonth()}
                        onChange={(e) => setCurrentDate(new Date(currentDate.getFullYear(), parseInt(e.target.value)))}
                        className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                          isDarkMode 
                            ? 'bg-gray-800 border-gray-600 text-white hover:bg-gray-700' 
                            : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'
                        }`}
                      >
                        {monthNames.map((month, index) => (
                          <option key={index} value={index}>{month}</option>
                        ))}
                      </select>
                      
                      <select
                        value={currentDate.getFullYear()}
                        onChange={(e) => setCurrentDate(new Date(parseInt(e.target.value), currentDate.getMonth()))}
                        className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                          isDarkMode 
                            ? 'bg-gray-800 border-gray-600 text-white hover:bg-gray-700' 
                            : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'
                        }`}
                      >
                        {Array.from({length: 10}, (_, i) => currentDate.getFullYear() - 2 + i).map(year => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => {
                    if (viewMode === 'month') {
                      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
                    } else {
                      goToNextWeek();
                    }
                  }}
                  className={`p-3 rounded-xl transition-all duration-200 hover:scale-110 ${
                    isDarkMode 
                      ? 'text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                {/* Today Button */}
                <button
                  onClick={() => setCurrentDate(new Date())}
                  className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105 ${
                    isDarkMode 
                      ? 'bg-gray-800 text-white hover:bg-gray-700 border border-gray-700' 
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200 border border-gray-200'
                  }`}
                >
                  Today
                </button>
                
                {/* View Options */}
                <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-gray-800">
                  <button
                    onClick={() => setViewMode('month')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      viewMode === 'month'
                        ? (isDarkMode ? 'bg-blue-600 text-white' : 'bg-white text-gray-900 shadow-sm')
                        : (isDarkMode ? 'text-gray-400 hover:text-white hover:bg-gray-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50')
                    }`}
                  >
                    Month
                  </button>
                  <button
                    onClick={() => setViewMode('week')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      viewMode === 'week'
                        ? (isDarkMode ? 'bg-blue-600 text-white' : 'bg-white text-gray-900 shadow-sm')
                        : (isDarkMode ? 'text-gray-400 hover:text-white hover:bg-gray-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50')
                    }`}
                  >
                    Week
                  </button>
                </div>
              </div>
            </div>

            {/* Platform Filter Bar - Calendar Only */}
            <div className={`p-4 rounded-xl border mb-6 ${
              isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
            }`}>
              <div className="flex flex-wrap items-center gap-3">
                <span className={`text-sm font-medium ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Filter by Platform:
                </span>
                
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setPlatformFilter('all')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      platformFilter === 'all'
                        ? (isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white')
                        : (isDarkMode 
                           ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                           : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
                    }`}
                  >
                    All Platforms
                  </button>
                  
                  {Object.entries(PLATFORM_CONFIG).map(([platformId, platform]) => {
                    const colors = getPlatformColors(platformId);
                    const isActive = platformFilter === platformId;
                    
                    return (
                      <button
                        key={platformId}
                        onClick={() => setPlatformFilter(platformId)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? `${colors.bg} ${colors.text}`
                            : (isDarkMode 
                               ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                               : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
                        }`}
                      >
                        <platform.icon className={`w-4 h-4 ${
                          isActive ? '' : (
                            platformId === 'instagram' ? 'text-pink-500' :
                            platformId === 'facebook' ? 'text-blue-500' :
                            platformId === 'youtube' ? 'text-red-500' :
                            platformId === 'linkedin' ? 'text-indigo-500' :
                            platformId === 'tiktok' ? 'text-black dark:text-white' :
                            'text-gray-600'
                          )
                        }`} />
                        {platform.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className={`border rounded-xl overflow-hidden shadow-lg ${
              isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
            }`}>
              {/* Week Days Header */}
              <div className={`grid grid-cols-7 border-b ${
                isDarkMode ? 'border-gray-700 bg-gray-750' : 'border-gray-200 bg-gray-50'
              }`}>
                {weekDays.map(day => (
                  <div key={day} 
                       className={`p-4 text-center text-sm font-semibold ${
                         isDarkMode ? 'text-gray-300' : 'text-gray-700'
                       }`}>
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Content - Switch between Month/Week */}
              {viewMode === 'month' ? (
                <div className="grid grid-cols-7">
                  {renderCalendar()}
                </div>
              ) : (
                <div className="p-4">
                  {renderWeekView()}
                </div>
              )}
            </div>

            {/* Platform Legend */}
            <div className={`p-4 rounded-xl border ${
              isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
            }`}>
              <h3 className={`text-sm font-semibold mb-3 ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Platform Colors
              </h3>
              <div className="flex flex-wrap gap-4">
                {Object.entries(PLATFORM_CONFIG).map(([platformId, platform]) => {
                  const colors = getPlatformColors(platformId);
                  return (
                    <div key={platformId} className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded ${colors.bg}`}></div>
                      <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        {platform.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="text-center py-12">
            <Image className={`w-16 h-16 mx-auto mb-4 ${
              isDarkMode ? 'text-gray-600' : 'text-gray-400'
            }`} />
            <p className={`text-lg font-medium mb-2 ${
              isDarkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Media Library
            </p>
            <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              Manage your media files and assets
            </p>
            <button
              onClick={() => setShowMediaLibrary(true)}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                isDarkMode 
                  ? 'bg-blue-600 text-white hover:bg-blue-700' 
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              <Upload className="w-4 h-4 inline mr-2" />
              Open Media Library
            </button>
          </div>
        )}

        {activeTab === 'list' && renderListView()}
      </div>

      {/* Post Type Selection Modal */}
      {showPostTypeModal && renderPostTypeModal()}

      {/* Post Creator Modal */}
      {showPostCreator && (
        <InstagramPostCreator
          key={`post-creator-${selectedPlatform}-${selectedPostType}-${Date.now()}`}
          onSave={(postData) => {
            console.log('📝 handleSavePost called with:', postData);
            handleSavePost(postData);
          }}
          onCancel={() => {
            console.log('🚪 onCancel from VisualCalendarScheduler called');
            closeModal();
          }}
          initialData={editingPost ? editingPost : selectedDate ? {
            scheduledDate: `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate).padStart(2, '0')}`,
            platform: selectedPlatform,
            postType: selectedPostType
          } : {
            platform: selectedPlatform,
            postType: selectedPostType
          }}
          isDarkMode={isDarkMode}
          selectedPlatform={selectedPlatform}
          selectedPostType={selectedPostType}
        />
      )}

      {/* Media Library Modal */}
      {showMediaLibrary && (
        <MediaLibrary
          onMediaSelect={() => {
            setShowMediaLibrary(false);
          }}
          onClose={() => setShowMediaLibrary(false)}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
};

VisualCalendarScheduler.propTypes = {
  isDarkMode: PropTypes.bool
};

export default VisualCalendarScheduler;