import React, { useEffect } from 'react';
import { SubtitleItem, CaptionTrack } from '../../types/subtitle';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface SubtitleDisplayProps {
  subtitles: SubtitleItem[];
  captionTracks?: CaptionTrack[];
  currentSubtitle: SubtitleItem | null;
  currentTime: number;
  loading: boolean;
  error: string | null;
  onSubtitleClick?: (subtitle: SubtitleItem) => void;
  onRetry?: () => void;
}

export const SubtitleDisplay: React.FC<SubtitleDisplayProps> = ({
  subtitles,
  captionTracks = [],
  currentSubtitle,
  currentTime,
  loading,
  error,
  onSubtitleClick,
  onRetry
}) => {
  // 自动滚动到当前字幕
  useEffect(() => {
    if (currentSubtitle) {
      const element = document.getElementById(`subtitle-${currentSubtitle.id}`);
      if (element) {
        element.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }
    }
  }, [currentSubtitle]);

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <LoadingSpinner size="md" />
        <p className="text-sm text-gray-500">Loading subtitles...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="text-center">
          <div className="text-red-600 mb-2">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-gray-900 mb-1">Failed to load subtitles</h3>
          <p className="text-sm text-gray-500 mb-4">{error}</p>
          <div className="text-xs text-gray-400 bg-gray-50 rounded-lg p-3 mb-4">
            <p className="mb-2"><strong>Technical note:</strong></p>
            <p>Subtitle content downloading requires special permissions or OAuth authentication. The system can detect available subtitle tracks but cannot access the actual content due to YouTube's API restrictions.</p>
          </div>
          {onRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Retry
            </button>
          )}
        </div>
      </div>
    );
  }

  if (subtitles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="text-center">
          <div className="text-gray-400 mb-2">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2h4a1 1 0 110 2h-1v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6H3a1 1 0 110-2h4zM6 6v12h12V6H6zm3 3h6v2H9V9zm0 4h6v2H9v-2z" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-gray-900 mb-1">No subtitles available</h3>
          <p className="text-sm text-gray-500 mb-4">
            This video doesn't have accessible subtitles or they couldn't be loaded.
          </p>
          
          {/* 显示检测到的字幕轨道信息 */}
          {captionTracks.length > 0 && (
            <div className="text-xs text-blue-600 bg-blue-50 rounded-lg p-3 mb-4">
              <p className="font-medium mb-2">✅ Detected subtitle tracks:</p>
              <ul className="space-y-1">
                {captionTracks.map((track) => (
                  <li key={track.id} className="flex items-center justify-between">
                    <span>{track.language.toUpperCase()}</span>
                    <span className="text-blue-500 text-xs">
                      {track.isAutomatic ? 'Auto-generated' : 'Manual'}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-blue-500">
                Content downloading requires authentication
              </p>
            </div>
          )}
          
          <div className="text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
            <p className="mb-1"><strong>Possible reasons:</strong></p>
            <ul className="list-disc list-inside space-y-1">
              <li>Video has no subtitle tracks</li>
              <li>Subtitles require authentication to access</li>
              <li>Network or API access restrictions</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* 当前字幕高亮显示 */}
      {currentSubtitle && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-blue-600">
              Current Subtitle
            </span>
            <span className="text-xs text-blue-500">
              {formatTime(currentSubtitle.startTime)} - {formatTime(currentSubtitle.endTime)}
            </span>
          </div>
          <p className="text-sm text-gray-900 leading-relaxed">
            {currentSubtitle.text}
          </p>
        </div>
      )}

      {/* 字幕列表 */}
      <div className="flex-1 overflow-y-auto space-y-2">
        <h3 className="text-sm font-medium text-gray-700 mb-3 sticky top-0 bg-white py-2">
          All Subtitles ({subtitles.length})
        </h3>
        
        {subtitles.map((subtitle) => {
          const isCurrent = currentSubtitle?.id === subtitle.id;
          const isPast = currentTime > subtitle.endTime;
          
          return (
            <div
              key={subtitle.id}
              id={`subtitle-${subtitle.id}`}
              className={`
                p-3 rounded-lg border cursor-pointer transition-all duration-200
                ${isCurrent 
                  ? 'border-blue-500 bg-blue-50 shadow-sm' 
                  : isPast 
                    ? 'border-gray-200 bg-gray-50 opacity-60' 
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }
              `}
              onClick={() => onSubtitleClick?.(subtitle)}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`
                  text-xs font-medium
                  ${isCurrent ? 'text-blue-600' : 'text-gray-500'}
                `}>
                  {formatTime(subtitle.startTime)}
                </span>
                <span className="text-xs text-gray-400">
                  {formatTime(subtitle.endTime - subtitle.startTime)}
                </span>
              </div>
              
              <p className={`
                text-sm leading-relaxed
                ${isCurrent 
                  ? 'text-gray-900 font-medium' 
                  : isPast 
                    ? 'text-gray-500' 
                    : 'text-gray-700'
                }
              `}>
                {subtitle.text}
              </p>
              
              {/* 进度条 */}
              {isCurrent && (
                <div className="mt-2">
                  <div className="w-full bg-blue-200 rounded-full h-1">
                    <div 
                      className="bg-blue-600 h-1 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${Math.max(0, Math.min(100, 
                          ((currentTime - subtitle.startTime) / (subtitle.endTime - subtitle.startTime)) * 100
                        ))}%` 
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};