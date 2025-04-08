import React, { useState, useEffect, useRef } from "react";
import * as Progress from "@radix-ui/react-progress";
import useApi from "@/hooks/useApi";

const SECONDS_TO_UPDATE = 10;

interface AnalysisProgressProps {
  id: string;
  state: string;
  setNewContent: (content: number) => void;
}

export const AnalysisProgress: React.FC<AnalysisProgressProps> = ({
  id,
  state,
  setNewContent,
}) => {
  const { get } = useApi();
  const [progress, setProgress] = useState(0);
  const [analyzed, setAnalyzed] = useState(0);
  const [total, setTotal] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout>();

  const fetchProgress = async () => {
    const res = await get.getJobAnalysisProgress(id);
    if (res) {
      setAnalyzed(res.analyzed);
      const totalRes = await get.getJobTotalProcessedVideos(id);
      const progress =
        Math.round(
          (Number(res.analyzed) / Number(totalRes.total)) * 100 * 100
        ) / 100;
      setProgress(progress);
      setTotal(totalRes.total);
      setNewContent(res.total - totalRes.total);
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
  }, [state]);

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-gray-500">
        <span className="text-green-600 font-medium">
          Analyzed {progress.toFixed(2)}%
        </span>
        <span>
          {analyzed.toLocaleString()} / {total.toLocaleString()}
        </span>
      </div>
      <Progress.Root
        value={Math.min(progress, 100)}
        className="h-1 w-full bg-gray-300 overflow-hidden rounded"
      >
        <Progress.Indicator
          className="bg-green-500 h-full"
          style={{
            width: `${Math.min(progress, 100)}%`,
            transition: "width 0.3s ease",
          }}
        />
      </Progress.Root>
    </div>
  );
};
