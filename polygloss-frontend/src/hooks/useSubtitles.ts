import { useState, useCallback, useEffect } from 'react';
import { youtubeAPI } from '../services/youtube/youtubeAPI';
import { SubtitleItem, CaptionTrack } from '../types/subtitle';
import { apiErrorHandler, globalErrorHandler } from '../services/utils/errorHandler';
import { cachedAPI, globalCache } from '../services/utils/cacheManager';

interface UseSubtitlesReturn {
  // 状态
  subtitles: SubtitleItem[];
  captionTracks: CaptionTrack[];
  currentSubtitle: SubtitleItem | null;
  loading: boolean;
  error: string | null;

  // 方法
  loadSubtitles: (videoId: string, language?: string) => Promise<void>;
  loadCaptionTracks: (videoId: string) => Promise<void>;
  setCurrentTime: (time: number) => void;
  clearSubtitles: () => void;
  clearError: () => void;
}

export const useSubtitles = (): UseSubtitlesReturn => {
  const [subtitles, setSubtitles] = useState<SubtitleItem[]>([]);
  const [captionTracks, setCaptionTracks] = useState<CaptionTrack[]>([]);
  const [currentSubtitle, setCurrentSubtitle] = useState<SubtitleItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTimeState] = useState(0);

  /**
   * 加载字幕轨道列表
   */
  const loadCaptionTracks = useCallback(async (videoId: string) => {
    try {
      setLoading(true);
      setError(null);

      console.log(`Loading caption tracks for video: ${videoId}`);

      // 生成缓存键
      const cacheKey = globalCache.generateKey('youtube_captions', { videoId });

      // 使用缓存的API调用
      const tracks = await cachedAPI.withCache(
        cacheKey,
        () => apiErrorHandler.withRetry(
          () => youtubeAPI.getCaptionTracks(videoId),
          'YouTube caption tracks'
        ),
        30 * 60 * 1000 // 30分钟缓存
      );

      console.log(`Loaded ${tracks.length} caption tracks:`, tracks);
      setCaptionTracks(tracks);
    } catch (err) {
      const errorMessage = globalErrorHandler.extractUserMessage || 'Failed to load caption tracks';
      setError(errorMessage);
      console.error('Load caption tracks error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * 加载字幕内容
   */
  const loadSubtitles = useCallback(async (videoId: string, language: string = 'en') => {
    try {
      setLoading(true);
      setError(null);
      
      console.log(`Loading subtitles for video: ${videoId}, language: ${language}`);

      // 生成缓存键
      const cacheKey = globalCache.generateKey('youtube_subtitles', { videoId, language });

      // 使用缓存的API调用
      const subtitleItems = await cachedAPI.withCache(
        cacheKey,
        () => apiErrorHandler.withRetry(
          () => youtubeAPI.getSubtitlesFromVideo(videoId, language),
          'YouTube subtitles'
        ),
        60 * 60 * 1000 // 1小时缓存
      );

      console.log(`Loaded ${subtitleItems.length} subtitles`);
      setSubtitles(subtitleItems);
      
      // 如果没有字幕，不设置错误（由UI组件处理显示）
      if (subtitleItems.length === 0) {
        console.log('No subtitles could be loaded for this video');
      }
      
    } catch (err) {
      const errorMessage = globalErrorHandler.extractUserMessage || 'Failed to load subtitles';
      setError(errorMessage);
      console.error('Load subtitles error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * 设置当前播放时间，更新当前字幕
   */
  const setCurrentTime = useCallback((time: number) => {
    setCurrentTimeState(time);
    
    // 找到当前时间对应的字幕
    const current = subtitles.find(subtitle => 
      time >= subtitle.startTime && time <= subtitle.endTime
    );
    
    setCurrentSubtitle(current || null);
  }, [subtitles]);

  /**
   * 清除字幕数据
   */
  const clearSubtitles = useCallback(() => {
    setSubtitles([]);
    setCaptionTracks([]);
    setCurrentSubtitle(null);
    setError(null);
  }, []);

  /**
   * 清除错误
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // 当字幕数据改变时，重新计算当前字幕
  useEffect(() => {
    if (subtitles.length > 0) {
      setCurrentTime(currentTime);
    }
  }, [subtitles, currentTime, setCurrentTime]);

  return {
    subtitles,
    captionTracks,
    currentSubtitle,
    loading,
    error,
    loadSubtitles,
    loadCaptionTracks,
    setCurrentTime,
    clearSubtitles,
    clearError
  };
};