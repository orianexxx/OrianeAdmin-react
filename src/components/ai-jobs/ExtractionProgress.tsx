import React, { useState, useEffect, useRef } from "react";
import * as Progress from "@radix-ui/react-progress";
import useApi from "@/hooks/useApi";

const SECONDS_TO_UPDATE = 10;

export const ExtractionProgress: React.FC<{
  shortcode: string;
  state: string;
  jobId: string;
}> = ({ shortcode, state, jobId }) => {
  const { get } = useApi();
  const [progress, setProgress] = useState(0);
  const [extracted, setExtracted] = useState(0);
  const [total, setTotal] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout>();

  const fetchProgress = async () => {
    const totalRes = await get.getJobTotalProcessedVideos(jobId);
    if (totalRes) {
      setTotal(totalRes.total);
    }
    const res = await get.getExtractionProgress(shortcode);
    if (res) {
      setExtracted(res.extracted > totalRes.total ? totalRes.total : res.extracted);
      setProgress(Math.round((res.extracted / totalRes.total) * 10000) / 100);

    }
  };

  useEffect(() => {
    fetchProgress();
    intervalRef.current = setInterval(fetchProgress, SECONDS_TO_UPDATE * 1000);
    if (state === "FINISHED") {
      clearInterval(intervalRef.current);
    }
    /* Remove interval when component unmounts */
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [state, jobId, shortcode]);

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-gray-500">
        <span className="text-blue-600 font-medium">
          Extracted {Math.min(progress, 100)?.toFixed(2)}%
        </span>
        <span>
          {extracted?.toLocaleString()} / {total?.toLocaleString()}
        </span>
      </div>
      <Progress.Root
        value={Math.min(progress, 100)}
        className="h-1 w-full bg-gray-300 overflow-hidden rounded"
      >
        <Progress.Indicator
          className="bg-blue-500 h-full"
          style={{
            width: `${Math.min(progress, 100)}%`,
            transition: "width 0.3s ease",
          }}
        />
      </Progress.Root>
    </div>
  );
};
