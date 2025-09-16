import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import { Upload, Search, Grid, List, Tag, X, Camera, Image, FileText, Video, Music, File, Trash2, Edit3, Filter } from 'lucide-react';

const MediaLibrary = ({ onMediaSelect, onClose, isDarkMode = false }) => {
  const [mediaFiles, setMediaFiles] = useState([
    // Sample media for testing
    {
      id: 1,
      name: 'sample-video.mp4',
      size: 5242880,
      type: 'video/mp4',
      url: 'https://www.w3schools.com/html/mov_bbb.mp4',
      tags: ['sample', 'video'],
      uploadDate: new Date().toISOString()
    },
    {
      id: 2,
      name: 'sample-image.jpg',
      size: 1048576,
      type: 'image/jpeg',
      url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop&crop=center',
      tags: ['sample', 'nature'],
      uploadDate: new Date().toISOString()
    },
    {
      id: 3,
      name: 'another-video.mp4',
      size: 3145728,
      type: 'video/mp4',
      url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
      tags: ['demo'],
      uploadDate: new Date().toISOString()
    }
  ]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [uploadMode, setUploadMode] = useState('file');
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFileUpload = (files) => {
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newMedia = {
          id: Date.now() + Math.random(),
          name: file.name,
          size: file.size,
          type: file.type,
          url: e.target.result,
          tags: [],
          uploadDate: new Date().toISOString()
        };
        setMediaFiles(prev => [newMedia, ...prev]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files);
    }
  };

  const addTag = (mediaId, tag) => {
    if (!tag.trim()) return;
    setMediaFiles(prev => prev.map(media => 
      media.id === mediaId 
        ? { ...media, tags: [...new Set([...media.tags, tag.trim()])] }
        : media
    ));
  };

  const removeTag = (mediaId, tagToRemove) => {
    setMediaFiles(prev => prev.map(media => 
      media.id === mediaId 
        ? { ...media, tags: media.tags.filter(tag => tag !== tagToRemove) }
        : media
    ));
  };

  const deleteMedia = (mediaId) => {
    setMediaFiles(prev => prev.filter(media => media.id !== mediaId));
  };

  const getAllTags = () => {
    const allTags = mediaFiles.flatMap(media => media.tags);
    return [...new Set(allTags)];
  };

  const filteredMedia = mediaFiles.filter(media => {
    const matchesSearch = media.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         media.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesTags = selectedTags.length === 0 || 
                       selectedTags.some(tag => media.tags.includes(tag));
    
    return matchesSearch && matchesTags;
  });

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type) => {
    if (type.startsWith('image/')) return <Image className="w-4 h-4" />;
    if (type.startsWith('video/')) return <Video className="w-4 h-4" />;
    if (type.startsWith('audio/')) return <Music className="w-4 h-4" />;
    if (type.includes('text') || type.includes('document')) return <FileText className="w-4 h-4" />;
    return <File className="w-4 h-4" />;
  };

  const MediaItem = ({ media }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [newTag, setNewTag] = useState('');

    const handleAddTag = (e) => {
      if (e.key === 'Enter' || e.type === 'click') {
        addTag(media.id, newTag);
        setNewTag('');
        setIsEditing(false);
      }
    };

    return (
      <div className={`border rounded-lg p-3 transition-all duration-200 hover:shadow-md cursor-pointer group ${
        isDarkMode 
          ? 'border-gray-700 bg-gray-800 hover:bg-gray-750' 
          : 'border-gray-200 bg-white hover:bg-gray-50'
      }`}
      onClick={() => onMediaSelect(media)}>
        
        {/* Media Preview */}
        <div className="aspect-square mb-2 rounded overflow-hidden bg-gray-100 flex items-center justify-center relative">
          {media.type.startsWith('image/') ? (
            <img src={media.url} alt={media.name} className="w-full h-full object-cover" />
          ) : media.type.startsWith('video/') ? (
            <div className="relative w-full h-full">
              <video 
                src={media.url} 
                className="w-full h-full object-cover" 
                muted
                preload="metadata"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
                <div className="w-8 h-8 bg-white bg-opacity-90 rounded-full flex items-center justify-center">
                  <Video className="w-4 h-4 text-gray-800" />
                </div>
              </div>
            </div>
          ) : (
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
            }`}>
              {getFileIcon(media.type)}
            </div>
          )}
        </div>

        {/* File Info */}
        <div className="space-y-2">
          <div>
            <p className={`font-medium text-sm truncate ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              {media.name}
            </p>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {formatFileSize(media.size)}
            </p>
          </div>

          {/* Tags */}
          <div className="space-y-1">
            <div className="flex flex-wrap gap-1">
              {media.tags.map(tag => (
                <span key={tag} 
                      className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${
                        isDarkMode 
                          ? 'bg-blue-900 text-blue-200' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                  {tag}
                  <button onClick={(e) => {
                    e.stopPropagation();
                    removeTag(media.id, tag);
                  }} className="hover:bg-blue-800 rounded-full p-0.5">
                    <X className="w-2 h-2" />
                  </button>
                </span>
              ))}
            </div>

            {/* Add Tag Input */}
            {isEditing ? (
              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="Add tag..."
                  className={`flex-1 px-2 py-1 text-xs border rounded ${
                    isDarkMode 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300'
                  }`}
                  autoFocus
                />
                <button onClick={handleAddTag} 
                        className={`px-2 py-1 text-xs rounded ${
                          isDarkMode 
                            ? 'bg-blue-600 text-white hover:bg-blue-700' 
                            : 'bg-blue-500 text-white hover:bg-blue-600'
                        }`}>
                  Add
                </button>
              </div>
            ) : (
              <button onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }} className={`text-xs flex items-center gap-1 px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity ${
                isDarkMode 
                  ? 'text-gray-400 hover:text-white' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}>
                <Tag className="w-3 h-3" />
                Add Tag
              </button>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex gap-1">
            <button onClick={(e) => {
              e.stopPropagation();
              setIsEditing(!isEditing);
            }} className={`p-1 rounded ${
              isDarkMode 
                ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
            }`}>
              <Edit3 className="w-3 h-3" />
            </button>
          </div>
          <button onClick={(e) => {
            e.stopPropagation();
            deleteMedia(media.id);
          }} className={`p-1 rounded ${
            isDarkMode 
              ? 'text-red-400 hover:text-red-300 hover:bg-red-900' 
              : 'text-red-500 hover:text-red-600 hover:bg-red-50'
          }`}>
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  };

  MediaItem.propTypes = {
    media: PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      name: PropTypes.string.isRequired,
      size: PropTypes.number.isRequired,
      type: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      tags: PropTypes.arrayOf(PropTypes.string).isRequired,
      uploadDate: PropTypes.string.isRequired
    }).isRequired
  };

  return createPortal(
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 ${
      isDarkMode ? 'bg-black bg-opacity-50' : 'bg-black bg-opacity-50'
    }`} onClick={onClose}>
      <div className={`w-full max-w-6xl max-h-[90vh] rounded-xl shadow-2xl overflow-hidden flex flex-col ${
        isDarkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'
      }`} onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b ${
          isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
        }`}>
          <div>
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Media Library
            </h2>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {mediaFiles.length} files • {filteredMedia.length} showing
            </p>
          </div>
          
          <button onClick={onClose} 
                  className={`p-2 rounded-lg transition-colors ${
                    isDarkMode 
                      ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Section */}
        <div className={`p-6 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex gap-2 mb-4">
            <button onClick={() => setUploadMode('file')}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      uploadMode === 'file' 
                        ? (isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white')
                        : (isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900')
                    }`}>
              <Upload className="w-4 h-4 inline mr-2" />
              Upload Files
            </button>
            <button onClick={() => setUploadMode('camera')}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      uploadMode === 'camera' 
                        ? (isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white')
                        : (isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900')
                    }`}>
              <Camera className="w-4 h-4 inline mr-2" />
              Camera
            </button>
          </div>

          {uploadMode === 'file' ? (
            <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              isDarkMode 
                ? 'border-gray-600 hover:border-gray-500 bg-gray-800' 
                : 'border-gray-300 hover:border-gray-400 bg-gray-50'
            }`}
            onDragOver={handleDragOver}
            onDrop={handleDrop}>
              <Upload className={`w-12 h-12 mx-auto mb-4 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-400'
              }`} />
              <p className={`text-lg font-medium mb-2 ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Drop files here or click to upload
              </p>
              <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                Support for images, videos, and documents
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*,.pdf,.doc,.docx"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
              />
              <button onClick={() => fileInputRef.current?.click()}
                      className={`mt-4 px-4 py-2 rounded-lg font-medium transition-colors ${
                        isDarkMode 
                          ? 'bg-blue-600 text-white hover:bg-blue-700' 
                          : 'bg-blue-500 text-white hover:bg-blue-600'
                      }`}>
                Choose Files
              </button>
            </div>
          ) : (
            <div className={`border-2 border-dashed rounded-lg p-6 text-center ${
              isDarkMode ? 'border-gray-600 bg-gray-800' : 'border-gray-300 bg-gray-50'
            }`}>
              <Camera className={`w-12 h-12 mx-auto mb-4 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-400'
              }`} />
              <p className={`text-lg font-medium mb-2 ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Take a photo or select from gallery
              </p>
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
              />
              <div className="flex gap-2 justify-center">
                <button onClick={() => {
                  cameraInputRef.current.capture = "environment";
                  cameraInputRef.current?.click();
                }} className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  isDarkMode 
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}>
                  Take Photo
                </button>
                <button onClick={() => {
                  cameraInputRef.current.removeAttribute("capture");
                  cameraInputRef.current?.click();
                }} className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-600 text-white hover:bg-gray-700' 
                    : 'bg-gray-500 text-white hover:bg-gray-600'
                }`}>
                  Choose from Gallery
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Search and Filters */}
        <div className={`p-6 border-b space-y-4 ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className={`w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-400'
              }`} />
              <input
                type="text"
                placeholder="Search files..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  isDarkMode 
                    ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
            
            <div className="flex gap-2">
              <button onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === 'grid' 
                          ? (isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white')
                          : (isDarkMode ? 'text-gray-400 hover:text-white hover:bg-gray-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100')
                      }`}>
                <Grid className="w-4 h-4" />
              </button>
              <button onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === 'list' 
                          ? (isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white')
                          : (isDarkMode ? 'text-gray-400 hover:text-white hover:bg-gray-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100')
                      }`}>
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Tag Filter */}
          {getAllTags().length > 0 && (
            <div className="flex flex-wrap gap-2">
              <Filter className={`w-4 h-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              {getAllTags().map(tag => (
                <button key={tag}
                        onClick={() => setSelectedTags(prev => 
                          prev.includes(tag) 
                            ? prev.filter(t => t !== tag)
                            : [...prev, tag]
                        )}
                        className={`px-3 py-1 text-xs rounded-full transition-colors ${
                          selectedTags.includes(tag)
                            ? (isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white')
                            : (isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300')
                        }`}>
                  {tag}
                </button>
              ))}
              {selectedTags.length > 0 && (
                <button onClick={() => setSelectedTags([])}
                        className={`px-3 py-1 text-xs rounded-full transition-colors ${
                          isDarkMode 
                            ? 'bg-red-600 text-white hover:bg-red-700' 
                            : 'bg-red-500 text-white hover:bg-red-600'
                        }`}>
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Media Grid/List */}
        <div className="flex-1 overflow-y-auto p-6 min-h-0">
          {filteredMedia.length === 0 ? (
            <div className="text-center py-12">
              <Image className={`w-16 h-16 mx-auto mb-4 ${
                isDarkMode ? 'text-gray-600' : 'text-gray-400'
              }`} />
              <p className={`text-lg font-medium mb-2 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {mediaFiles.length === 0 ? 'No media files yet' : 'No files match your search'}
              </p>
              <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                {mediaFiles.length === 0 ? 'Upload some files to get started' : 'Try adjusting your search or filters'}
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {filteredMedia.map(media => (
                <MediaItem key={media.id} media={media} />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMedia.map(media => (
                <div key={media.id} 
                     onClick={() => onMediaSelect(media)}
                     className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md group ${
                       isDarkMode 
                         ? 'border-gray-700 bg-gray-800 hover:bg-gray-750' 
                         : 'border-gray-200 bg-white hover:bg-gray-50'
                     }`}>
                  
                  {/* Preview */}
                  <div className="w-12 h-12 rounded overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0">
                    {media.type.startsWith('image/') ? (
                      <img src={media.url} alt={media.name} className="w-full h-full object-cover" />
                    ) : media.type.startsWith('video/') ? (
                      <div className="relative w-12 h-12">
                        <video 
                          src={media.url} 
                          className="w-full h-full object-cover rounded" 
                          muted
                          preload="metadata"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 rounded">
                          <Video className="w-3 h-3 text-white" />
                        </div>
                      </div>
                    ) : (
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                      }`}>
                        {getFileIcon(media.type)}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium truncate ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      {media.name}
                    </p>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {formatFileSize(media.size)} • {new Date(media.uploadDate).toLocaleDateString()}
                    </p>
                    {media.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {media.tags.map(tag => (
                          <span key={tag} 
                                className={`inline-block px-2 py-0.5 text-xs rounded ${
                                  isDarkMode ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-800'
                                }`}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => {
                      e.stopPropagation();
                      deleteMedia(media.id);
                    }} className={`p-2 rounded-lg transition-colors ${
                      isDarkMode 
                        ? 'text-red-400 hover:text-red-300 hover:bg-red-900' 
                        : 'text-red-500 hover:text-red-600 hover:bg-red-50'
                    }`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

MediaLibrary.propTypes = {
  onMediaSelect: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  isDarkMode: PropTypes.bool
};

export default MediaLibrary;