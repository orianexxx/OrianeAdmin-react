import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle2, RefreshCcw } from 'lucide-react';
import useApi from '@/hooks/useApi';

interface WatchedContentInfo {
  published_at: Date;
  watched_videos: number;
  extracted: number;
}

interface WatchedContentDisplayProps {
  monitoredVideo: string;
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
  setPublishedDate: (publishedDate: Date) => void;
  onStatsUpdate?: (stats: { watched_videos: number; fetched: number; extracted: number }) => void;
  getExtractionExpCost: (num_of_videos: number) => string;
  getAnalysisExpCost: (num_of_videos: number) => string;
}

export const WatchedContentDisplay: React.FC<WatchedContentDisplayProps> = ({
  monitoredVideo,
  isLoading,
  setIsLoading,
  setPublishedDate,
  onStatsUpdate,
  getExtractionExpCost,
  getAnalysisExpCost
}) => {
  const { get } = useApi();
  const [watchedContentInfo, setWatchedContentInfo] = useState<WatchedContentInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchWatchedContent = async () => {
    if (!monitoredVideo) {
      setWatchedContentInfo(null);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const info = await get.watchedVideosStatsByShortcode(monitoredVideo);
      setWatchedContentInfo(info);
      onStatsUpdate?.({
        watched_videos: info.watched_videos,
        fetched: info.fetched,
        extracted: info.extracted
      });
      if (watchedContentInfo) {
        setPublishedDate(watchedContentInfo.published_at);
      }
    } catch (error) {
      console.error("Error fetching watched content:", error);
      setError("Failed to fetch watched content. Please try again.");
      setWatchedContentInfo(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWatchedContent();
  }, [monitoredVideo, onStatsUpdate]);

  return (
    <div className="space-y-2">
      <div className="text-sm text-gray-600 flex items-center gap-2">
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
            <span className="text-gray-500 italic">Loading watched content...</span>
          </>
        ) : error ? (
          <div className="flex items-center gap-2">
            <span className="text-red-500">{error}</span>
            <button
              onClick={() => fetchWatchedContent()}
              className="p-1 hover:bg-gray-100 rounded-full"
              title="Retry"
            >
              <RefreshCcw className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        ) : watchedContentInfo ? (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>
                {watchedContentInfo.watched_videos.toLocaleString()} videos after{' '}
                {new Date(watchedContentInfo.published_at).toLocaleString()}
              </span>
              <button
                onClick={() => fetchWatchedContent()}
                className="p-1 hover:bg-gray-100 rounded-full"
                title="Retry"
              >
                <RefreshCcw className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <div className="ml-6 text-gray-500">
              <span>{watchedContentInfo.extracted.toLocaleString()} videos with extracted frames</span>
            </div>
            <div className="ml-6 text-gray-500 pt-1">
              ⚗️ <span>Extraction estimated cost: ${getExtractionExpCost(watchedContentInfo.watched_videos - watchedContentInfo.extracted)}</span>
            </div>
            <div className="ml-6 text-gray-500">
              🔎 <span>Analysis estimated cost: ${getAnalysisExpCost(watchedContentInfo.watched_videos)}</span>
            </div>
          </div>
        ) : (
          <span className="text-gray-500 italic">
            Select a monitored video to load watched content
          </span>
        )}
      </div>
    </div>
  );
}; 