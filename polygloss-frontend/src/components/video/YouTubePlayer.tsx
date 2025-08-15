import { useEffect, useRef, useCallback } from 'react';

// YouTube Player API 类型定义
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

interface YouTubePlayerProps {
  videoId: string;
  onTimeUpdate?: (currentTime: number) => void;
  onStateChange?: (state: number) => void;
  onReady?: () => void;
}

export const YouTubePlayer: React.FC<YouTubePlayerProps> = ({
  videoId,
  onTimeUpdate,
  onStateChange,
  onReady,
}) => {
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeTrackingInterval = useRef<number | null>(null);

  const initializePlayer = useCallback(() => {
    if (!containerRef.current || !window.YT || !videoId) return;

    // 清理现有播放器
    if (playerRef.current) {
      playerRef.current.destroy();
    }

    playerRef.current = new window.YT.Player(containerRef.current, {
      height: '100%',
      width: '100%',
      videoId: videoId,
      playerVars: {
        'playsinline': 1,
        'modestbranding': 1,
        'rel': 0,
        'showinfo': 0,
        'cc_load_policy': 1, // 启用字幕
        'hl': 'en', // 界面语言
        'iv_load_policy': 3, // 关闭视频注释
      },
      events: {
        'onReady': onPlayerReady,
        'onStateChange': onPlayerStateChange,
      }
    });
  }, [videoId]);

  const onPlayerReady = () => {
    console.log('YouTube Player Ready');
    if (onReady) {
      onReady();
    }
  };

  const onPlayerStateChange = (event: any) => {
    if (onStateChange) {
      onStateChange(event.data);
    }

    // 根据播放状态管理时间跟踪
    if (event.data === window.YT.PlayerState.PLAYING) {
      startTimeTracking();
    } else {
      stopTimeTracking();
    }
  };

  const startTimeTracking = () => {
    if (timeTrackingInterval.current) return;

    timeTrackingInterval.current = setInterval(() => {
      if (playerRef.current && onTimeUpdate) {
        try {
          const currentTime = playerRef.current.getCurrentTime();
          if (currentTime !== undefined) {
            onTimeUpdate(currentTime);
          }
        } catch (error) {
          console.error('Error getting current time:', error);
        }
      }
    }, 500); // 每500ms更新一次
  };

  const stopTimeTracking = () => {
    if (timeTrackingInterval.current) {
      clearInterval(timeTrackingInterval.current);
      timeTrackingInterval.current = null;
    }
  };

  // 加载 YouTube API
  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      if (firstScriptTag.parentNode) {
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
      }

      window.onYouTubeIframeAPIReady = initializePlayer;
    } else {
      initializePlayer();
    }

    return () => {
      stopTimeTracking();
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (error) {
          console.error('Error destroying player:', error);
        }
      }
    };
  }, [initializePlayer]);

  // 当 videoId 变化时，加载新视频
  useEffect(() => {
    if (playerRef.current && videoId) {
      try {
        playerRef.current.loadVideoById(videoId);
      } catch (error) {
        console.error('Error loading video:', error);
      }
    }
  }, [videoId]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      stopTimeTracking();
    };
  }, []);

  if (!videoId) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <div className="text-4xl mb-4">🎬</div>
          <h3 className="text-lg font-medium mb-2">No Video Selected</h3>
          <p className="text-gray-300">
            Search for a video or paste a YouTube URL to get started
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="youtube-player-container w-full h-full relative bg-black">
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};