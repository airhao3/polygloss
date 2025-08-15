import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { VideoInfo } from '../../types/video';
import { useYouTubeAPI } from '../../hooks/useYouTubeAPI';
import { YouTubeAPIService } from '../../services/youtube/youtubeAPI';

interface VideoSearchProps {
  onVideoSelect: (video: VideoInfo) => void;
  loading?: boolean;
}

export const VideoSearch: React.FC<VideoSearchProps> = ({
  onVideoSelect,
  loading: externalLoading = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  
  const {
    searchResults,
    currentVideo,
    loading,
    error,
    searchVideos,
    loadVideoFromUrl,
    clearError
  } = useYouTubeAPI();

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    clearError();
    await searchVideos({
      query: searchQuery,
      maxResults: 12,
      order: 'relevance'
    });
  };

  const handleUrlSubmit = async () => {
    if (!youtubeUrl.trim()) return;
    
    clearError();
    await loadVideoFromUrl(youtubeUrl);
  };

  // 当通过URL加载视频时，自动选择视频
  useEffect(() => {
    if (currentVideo) {
      onVideoSelect(currentVideo);
    }
  }, [currentVideo, onVideoSelect]);

  // 处理视频选择
  const handleVideoSelect = (video: VideoInfo) => {
    onVideoSelect(video);
  };

  const isLoading = loading.search || loading.video || externalLoading;

  return (
    <div className="space-y-6">
      {/* Search Section */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Find Videos to Learn From
        </h2>
        
        <div className="space-y-4">
          {/* Search by Keywords */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">
              Search YouTube
            </h3>
            <div className="flex gap-2">
              <Input
                placeholder="Enter keywords to search for videos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button 
                onClick={handleSearch}
                loading={isLoading}
                disabled={!searchQuery.trim()}
              >
                Search
              </Button>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <div className="text-red-600 text-sm">
                  {error}
                </div>
                <button
                  onClick={clearError}
                  className="ml-auto text-red-600 hover:text-red-800"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">or</span>
            </div>
          </div>

          {/* YouTube URL Input */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">
              Enter YouTube URL
            </h3>
            <div className="flex gap-2">
              <Input
                placeholder="https://www.youtube.com/watch?v=..."
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleUrlSubmit()}
              />
              <Button 
                onClick={handleUrlSubmit}
                loading={isLoading}
                disabled={!youtubeUrl.trim()}
              >
                Load
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Search Results */}
      {searchResults && searchResults.videos.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Search Results
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {searchResults.videos.map((video) => (
              <div
                key={video.videoId}
                className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleVideoSelect(video)}
              >
                <img
                  src={video.thumbnails.medium}
                  alt={video.title}
                  className="w-full h-32 object-cover"
                />
                <div className="p-3">
                  <h4 className="font-medium text-sm text-gray-900 line-clamp-2">
                    {video.title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1">
                    {video.channelTitle}
                  </p>
                  <div className="flex justify-between items-center mt-1">
                    <p className="text-xs text-gray-400">
                      {new Date(video.publishedAt).toLocaleDateString()}
                    </p>
                    {video.duration && (
                      <p className="text-xs text-gray-400">
                        {YouTubeAPIService.formatDuration(YouTubeAPIService.parseDuration(video.duration))}
                      </p>
                    )}
                  </div>
                  {video.viewCount && (
                    <p className="text-xs text-gray-400 mt-1">
                      {Number(video.viewCount).toLocaleString()} views
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};