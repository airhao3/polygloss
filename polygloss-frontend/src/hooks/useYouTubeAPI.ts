import { useState, useCallback } from 'react';
import { youtubeAPI } from '../services/youtube/youtubeAPI';
import { VideoInfo, VideoSearchResult, VideoSearchParams } from '../types/video';
import { apiErrorHandler, globalErrorHandler } from '../services/utils/errorHandler';
import { cachedAPI, globalCache } from '../services/utils/cacheManager';

interface UseYouTubeAPIReturn {
  // 状态
  searchResults: VideoSearchResult | null;
  currentVideo: VideoInfo | null;
  loading: {
    search: boolean;
    video: boolean;
  };
  error: string | null;

  // 方法
  searchVideos: (params: VideoSearchParams) => Promise<void>;
  loadVideoFromUrl: (url: string) => Promise<void>;
  loadVideoById: (videoId: string) => Promise<void>;
  clearResults: () => void;
  clearError: () => void;
}

export const useYouTubeAPI = (): UseYouTubeAPIReturn => {
  const [searchResults, setSearchResults] = useState<VideoSearchResult | null>(null);
  const [currentVideo, setCurrentVideo] = useState<VideoInfo | null>(null);
  const [loading, setLoading] = useState({
    search: false,
    video: false
  });
  const [error, setError] = useState<string | null>(null);

  /**
   * 搜索视频
   */
  const searchVideos = useCallback(async (params: VideoSearchParams) => {
    try {
      setLoading(prev => ({ ...prev, search: true }));
      setError(null);

      // 生成缓存键
      const cacheKey = globalCache.generateKey('youtube_search', params);

      // 使用缓存的API调用
      const results = await cachedAPI.withCache(
        cacheKey,
        () => apiErrorHandler.withRetry(
          () => youtubeAPI.searchVideos(params),
          'YouTube video search'
        ),
        2 * 60 * 1000 // 2分钟缓存
      );

      setSearchResults(results);
    } catch (err) {
      const errorMessage = globalErrorHandler.extractUserMessage || 'Search failed';
      setError(errorMessage);
      console.error('Search videos error:', err);
    } finally {
      setLoading(prev => ({ ...prev, search: false }));
    }
  }, []);

  /**
   * 从URL加载视频
   */
  const loadVideoFromUrl = useCallback(async (url: string) => {
    try {
      setLoading(prev => ({ ...prev, video: true }));
      setError(null);

      // 提取视频ID
      const videoId = youtubeAPI.extractVideoId(url);
      if (!videoId) {
        throw new Error('Invalid YouTube URL');
      }

      await loadVideoById(videoId);
    } catch (err) {
      const errorMessage = globalErrorHandler.extractUserMessage || 'Failed to load video';
      setError(errorMessage);
      console.error('Load video from URL error:', err);
      setLoading(prev => ({ ...prev, video: false }));
    }
  }, []);

  /**
   * 根据视频ID加载视频
   */
  const loadVideoById = useCallback(async (videoId: string) => {
    try {
      setLoading(prev => ({ ...prev, video: true }));
      setError(null);

      // 生成缓存键
      const cacheKey = globalCache.generateKey('youtube_video', { videoId });

      // 使用缓存的API调用
      const video = await cachedAPI.withCache(
        cacheKey,
        () => apiErrorHandler.withRetry(
          () => youtubeAPI.getVideoById(videoId),
          'YouTube video details'
        ),
        10 * 60 * 1000 // 10分钟缓存
      );

      if (!video) {
        throw new Error('Video not found');
      }

      setCurrentVideo(video);
    } catch (err) {
      const errorMessage = globalErrorHandler.extractUserMessage || 'Failed to load video';
      setError(errorMessage);
      console.error('Load video by ID error:', err);
    } finally {
      setLoading(prev => ({ ...prev, video: false }));
    }
  }, []);

  /**
   * 清除搜索结果
   */
  const clearResults = useCallback(() => {
    setSearchResults(null);
    setCurrentVideo(null);
    setError(null);
  }, []);

  /**
   * 清除错误
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    searchResults,
    currentVideo,
    loading,
    error,
    searchVideos,
    loadVideoFromUrl,
    loadVideoById,
    clearResults,
    clearError
  };
};