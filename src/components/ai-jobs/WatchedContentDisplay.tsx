import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle2, RefreshCcw } from 'lucide-react';
import { Label } from '@/components/ui/label';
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
  onStatsUpdate?: (stats: { watched_videos: number; fetched: number; extracted: number }) => void;
  getEstimatedCost: (num_of_videos: number) => Promise<number>;
}

export const WatchedContentDisplay: React.FC<WatchedContentDisplayProps> = ({
  monitoredVideo,
  isLoading,
  setIsLoading,
  onStatsUpdate,
  getEstimatedCost
}) => {
  const { get } = useApi();
  const [watchedContentInfo, setWatchedContentInfo] = useState<WatchedContentInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [estimatedCost, setEstimatedCost] = useState<number>(0);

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
      const cost = await getEstimatedCost(info.watched_videos);
      setEstimatedCost(cost);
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
          <div className="flex items-center my-2">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
            <span className="text-primary italic ml-2">Loading watched content...</span>
          </div>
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
            <div className="text-gray-500">
              Published at {new Date(watchedContentInfo.published_at).toLocaleString()}
            </div>
            <div className="pt-2">
              <Label className="text-sm font-medium text-gray-700">
                Watched Videos
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>
                {watchedContentInfo.extracted.toLocaleString()} newer videos ready to be compared.
              </span>
              <button
                onClick={() => fetchWatchedContent()}
                className="p-1 hover:bg-gray-100 rounded-full"
                title="Retry"
              >
                <RefreshCcw className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <div className="text-gray-600">
              🔎 
              <span className="ml-2">
                Analysis estimated cost: 
                <span className="font-semibold ml-2">${estimatedCost.toFixed(2)}</span>
              </span>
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