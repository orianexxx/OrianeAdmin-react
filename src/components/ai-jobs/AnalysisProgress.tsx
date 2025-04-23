import React, { useState, useEffect, useRef } from "react";
import * as Progress from "@radix-ui/react-progress";
import useApi from "@/hooks/useApi";

const SECONDS_TO_UPDATE = 10;

interface AnalysisProgressProps {
  id: string;
  state: string;
  setNewContents: (contents: Record<string, number>) => void;
  newContents: Record<string, number>;
}

export const AnalysisProgress: React.FC<AnalysisProgressProps> = ({
  id,
  state,
  setNewContents,
  newContents,
}) => {
  const { get } = useApi();
  const [progress, setProgress] = useState(0);
  const [analyzed, setAnalyzed] = useState(0);
  const [total, setTotal] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout>();

  const fetchProgress = async () => {
    const totalRes = await get.getJobTotalProcessedVideos(id);
    if (totalRes) {
      setTotal(totalRes.total);
    }
    const res = await get.getAnalysisProgress(id);
    if (res) {
      setAnalyzed(res.analyzed);
      const progress = Math.round((res.analyzed / totalRes.total) * 10000) / 100;
      setProgress(progress);
      if (!newContents[id]) {
        setNewContents({
          ...newContents,
          [id]: res.total - totalRes.total,
        });
      }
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
        <div>
          <span className="text-xs text-start text-gray-700 py-1 font-mono font-medium">
            Progress:
            <span className="text-green-600 font-medium ml-2">
              {Math.round(progress) >= 100 ? 100 : Math.min(progress, 100).toFixed(2) }% <span className="text-xs">analyzed</span>
            </span>
          </span>
        </div>
        <span className="text-gray-500">
          <span className="text-[11px]">{Math.min(analyzed, total).toLocaleString()}</span>
          <span className="text-[11px]"> / </span>
          <span className="text-[13px]">{total.toLocaleString()}</span>
        </span>
      </div>
      <Progress.Root
        value={Math.min(progress, 100)}
        className="h-1.5 w-full bg-gray-300 overflow-hidden rounded"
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
