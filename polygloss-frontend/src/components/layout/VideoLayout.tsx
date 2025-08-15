import React from 'react';

interface VideoLayoutProps {
  videoPlayer: React.ReactNode;
  subtitleDisplay: React.ReactNode;
  analysisPanel: React.ReactNode;
}

export const VideoLayout: React.FC<VideoLayoutProps> = ({
  videoPlayer,
  subtitleDisplay,
  analysisPanel,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-screen">
        
        {/* Left Side - Video Player (占3/4宽度) */}
        <div className="lg:col-span-3 space-y-6">
          {/* Video Player */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="aspect-video bg-black">
              {videoPlayer}
            </div>
          </div>

          {/* Analysis Panel */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Language Analysis
            </h3>
            {analysisPanel}
          </div>
        </div>

        {/* Right Side - Subtitles (占1/4宽度) */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-lg p-4 h-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Subtitles
            </h3>
            <div className="h-full overflow-y-auto">
              {subtitleDisplay}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};