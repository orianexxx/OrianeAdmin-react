import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { Switch } from "@/components/ui/switch";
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
  runExtractFrames: boolean;
  setRunExtractFrames: (runExtractFrames: boolean) => void;
  setPublishedDate: (publishedDate: Date) => void;
  onStatsUpdate?: (stats: { watched_videos: number; fetched: number; extracted: number }) => void;
}

export const WatchedContentDisplay: React.FC<WatchedContentDisplayProps> = ({
  monitoredVideo,
  isLoading,
  setIsLoading,
  runExtractFrames,
  setRunExtractFrames,
  setPublishedDate,
  onStatsUpdate
}) => {
  const { get } = useApi();
  const [watchedContentInfo, setWatchedContentInfo] = useState<WatchedContentInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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
          setPublishedDate(new Date(watchedContentInfo.published_at));
        }
      } catch (error) {
        console.error("Error fetching watched content:", error);
        setError("Failed to fetch watched content. Please try again.");
        setWatchedContentInfo(null);
      } finally {
        setIsLoading(false);
      }
    };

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
          <span className="text-red-500">{error}</span>
        ) : watchedContentInfo ? (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>
                {watchedContentInfo.watched_videos.toLocaleString()} videos after{' '}
                {new Date(watchedContentInfo.published_at).toLocaleString()}
              </span>
            </div>
            <div className="ml-6 text-gray-500">
              <span>Extracted frames: {watchedContentInfo.extracted.toLocaleString()}</span>
            </div>
            {Number(watchedContentInfo.extracted) !== Number(watchedContentInfo.watched_videos) && (
              <div className="pt-1">
                <Switch
                  checked={runExtractFrames}
                  onCheckedChange={setRunExtractFrames}
                  aria-label="GPU Switch"
                />
                <Label htmlFor="select-model" className="ml-2 text-sm font-medium text-gray-700">
                  Extract all frames before starting the analysis
                </Label>
              </div>
            )}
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