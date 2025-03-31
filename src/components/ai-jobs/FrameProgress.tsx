import React, { useState, useEffect } from 'react';
import * as Progress from '@radix-ui/react-progress';
import useApi from '@/hooks/useApi';

const INTERVAL = 5000;

export const FrameProgress: React.FC<{ shortcode: string }> = ({ shortcode }) => {
  const { get } = useApi();
  const [progress, setProgress] = useState(0);
  const [extracted, setExtracted] = useState(0);
  const [total, setTotal] = useState(0);
  
  const fetchProgress = async () => {
    const res = await get.watchedVideosStatsByShortcode(shortcode);
    console.log(res);
    if (res) {
      const progress = Math.round((res.extracted / res.watched_videos) * 100 * 100) / 100;
      setProgress(progress);
      setExtracted(res.extracted);
      if (!total) {
        setTotal(res.watched_videos);
      }
    }
  };

  useEffect(() => {
    fetchProgress();
    const intervalId = setInterval(fetchProgress, INTERVAL);
    return () => clearInterval(intervalId);
  }, []); 

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-gray-500">
        <span>Extracted</span>
        <span>{extracted} / {total}</span>
      </div>
      <Progress.Root
        value={progress}
        className="h-1 w-full bg-gray-300 overflow-hidden rounded"
      >
        <Progress.Indicator
          className="bg-blue-500 h-full"
          style={{
            width: `${progress}%`,
            transition: 'width 0.3s ease'
          }}
        />
      </Progress.Root>
    </div>
  );
};
