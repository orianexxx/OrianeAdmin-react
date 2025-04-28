import React, { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import useApi from "@/hooks/useApi";

interface MatchesProps {
  jobId: string;
  threshold: number;
}

const SECONDS_TO_UPDATE = 28;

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
        className={`px-2.5 py-1.5 hover:bg-green-50 font-medium shadow-md shadow-gray-200 ${
          numberOfMatches > 0
            ? "bg-green-50 text-black border-green-500 hover:shadow-md hover:shadow-green-100"
            : "bg-gray-50 text-gray-600 border-gray-200"
        }`}
      >
        <span className="font-bold mr-1">{numberOfMatches.toLocaleString()}</span> potential matches
      </Badge>
    </div>
  );
};
