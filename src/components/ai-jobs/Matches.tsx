import React, { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import useApi from "@/hooks/useApi";

interface MatchesProps {
  jobId: string;
  threshold: number;
}

const SECONDS_TO_UPDATE = 10;

export const Matches: React.FC<MatchesProps> = ({ jobId, threshold }) => {
  const [numberOfMatches, setNumberOfMatches] = useState<number>(0);
  const { get } = useApi();

  const fetchNumberOfMatches = async () => {
    const res = await get.getNumberOfMatches(jobId, threshold);
    if (res) {
      setNumberOfMatches(res.matches);
    }
  };

  useEffect(() => {
    fetchNumberOfMatches();
    const interval = setInterval(
      fetchNumberOfMatches,
      SECONDS_TO_UPDATE * 1000
    );
    /* Clear interval when component unmounts */
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <Badge
        className={`${
          numberOfMatches > 0
            ? "bg-violet-50 text-violet-600 border-violet-200"
            : "bg-gray-50 text-gray-600 border-gray-200"
        } px-2.5 py-1 font-medium hover:bg-gray-100 transition-colors`}
      >
        {numberOfMatches}
      </Badge>
    </div>
  );
};
