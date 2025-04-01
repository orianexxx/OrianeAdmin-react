import React, { useState, useEffect } from 'react';
import * as Progress from '@radix-ui/react-progress';
import useApi from '@/hooks/useApi';

const INTERVAL = 5000;

export const AnalysisProgress: React.FC<{ id: string }> = ({ id }) => {
  const { get } = useApi();
  const [progress, setProgress] = useState(0);
  const [analyzed, setAnalyzed] = useState(0);
  const [total, setTotal] = useState(0);
  
  const fetchProgress = async () => {
    const res = await get.getJobAnalysisProgress(id);
    if (res) {
      setProgress(res.progress);
      setAnalyzed(res.analyzed);
      if (!total) {
        setTotal(res.total);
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
        <span>Analyzed</span>
        <span>{analyzed.toLocaleString()} / {total.toLocaleString()}</span>
      </div>
      <Progress.Root
        value={progress}
        className="h-1 w-full bg-gray-300 overflow-hidden rounded"
      >
        <Progress.Indicator
          className="bg-green-500 h-full"
          style={{
            width: `${progress}%`,
            transition: 'width 0.3s ease'
          }}
        />
      </Progress.Root>
    </div>
  );
};
