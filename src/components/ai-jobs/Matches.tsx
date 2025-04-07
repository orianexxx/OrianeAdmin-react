import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import useApi from '@/hooks/useApi';

interface MatchesProps {
  jobId: string;
};

const SECONDS_TO_UPDATE = 10;

export const Matches: React.FC<MatchesProps> = ({ jobId }) => {
  const [numberOfMatches, setNumberOfMatches] = useState<number>(0);
  const { get } = useApi();

  const fetchNumberOfMatches = async () => {
    const res = await get.getNumberOfMatches(jobId);
    if (res) {
      setNumberOfMatches(res.matches);
    }
  };

  useEffect(() => {
    fetchNumberOfMatches();
    const interval = setInterval(fetchNumberOfMatches, SECONDS_TO_UPDATE * 1000);
    /* Clear interval when component unmounts */
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <Badge variant="outline">
        {numberOfMatches}
      </Badge>
    </div>
  );  
};