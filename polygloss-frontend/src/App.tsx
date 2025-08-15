import { useState } from 'react';
import { MainLayout } from './components/layout/MainLayout';
import { VideoLayout } from './components/layout/VideoLayout';
import { VideoSearch } from './components/video/VideoSearch';
import { YouTubePlayer } from './components/video/YouTubePlayer';
import { SubtitleDisplay } from './components/subtitle/SubtitleDisplay';
import { LoadingSpinner } from './components/ui/LoadingSpinner';
import { VideoInfo } from './types/video';
import { useSubtitles } from './hooks/useSubtitles';

function App() {
  const [currentVideo, setCurrentVideo] = useState<VideoInfo | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [, setPlayerState] = useState<number>(-1);
  const [loading, setLoading] = useState<boolean>(false);
  
  const {
    subtitles,
    captionTracks,
    currentSubtitle,
    loading: subtitlesLoading,
    error: subtitlesError,
    loadSubtitles,
    loadCaptionTracks,
    setCurrentTime: setSubtitleTime,
    clearError: clearSubtitlesError
  } = useSubtitles();

  const handleVideoSelect = (video: VideoInfo) => {
    setCurrentVideo(video);
    console.log('Selected video:', video);
    // 加载字幕轨道和字幕内容
    loadCaptionTracks(video.videoId);
    loadSubtitles(video.videoId);
  };

  const handleTimeUpdate = (time: number) => {
    setCurrentTime(time);
    // 更新字幕时间
    setSubtitleTime(time);
  };

  const handlePlayerStateChange = (state: number) => {
    setPlayerState(state);
    console.log('Player state changed:', state);
  };

  const handlePlayerReady = () => {
    console.log('Player is ready');
    setLoading(false);
  };

  // 处理字幕点击跳转
  const handleSubtitleClick = (subtitle: any) => {
    // TODO: 实现跳转到指定时间的功能
    console.log('Jump to time:', subtitle.startTime);
  };

  // 重试加载字幕
  const handleRetrySubtitles = () => {
    if (currentVideo) {
      clearSubtitlesError();
      loadCaptionTracks(currentVideo.videoId);
      loadSubtitles(currentVideo.videoId);
    }
  };

  // 临时分析面板组件
  const AnalysisPanel = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-2">Grammar Analysis</h4>
        <p className="text-sm text-gray-500">
          Grammar analysis will appear here when a subtitle is selected.
        </p>
      </div>
      
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-2">Vocabulary</h4>
        <p className="text-sm text-gray-500">
          Word definitions and explanations will appear here.
        </p>
      </div>
      
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-2">Translation</h4>
        <p className="text-sm text-gray-500">
          Translation results will appear here.
        </p>
      </div>
    </div>
  );

  return (
    <MainLayout>
      {!currentVideo ? (
        // 显示搜索界面
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Start Learning with Videos
            </h2>
            <p className="text-lg text-gray-600">
              Search for YouTube videos or paste a URL to begin your language learning journey
            </p>
          </div>
          
          <VideoSearch 
            onVideoSelect={handleVideoSelect}
            loading={loading}
          />
        </div>
      ) : (
        // 显示视频学习界面
        <VideoLayout
          videoPlayer={
            loading ? (
              <LoadingSpinner size="lg" text="Loading video..." />
            ) : (
              <YouTubePlayer
                videoId={currentVideo.videoId}
                onTimeUpdate={handleTimeUpdate}
                onStateChange={handlePlayerStateChange}
                onReady={handlePlayerReady}
              />
            )
          }
          subtitleDisplay={
            <SubtitleDisplay
              subtitles={subtitles}
              captionTracks={captionTracks}
              currentSubtitle={currentSubtitle}
              currentTime={currentTime}
              loading={subtitlesLoading}
              error={subtitlesError}
              onSubtitleClick={handleSubtitleClick}
              onRetry={handleRetrySubtitles}
            />
          }
          analysisPanel={<AnalysisPanel />}
        />
      )}
    </MainLayout>
  );
}

export default App;
