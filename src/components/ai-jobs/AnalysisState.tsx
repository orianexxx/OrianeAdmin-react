import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import useApi from '@/hooks/useApi';

interface AiJobStateProps {
  jobId: string;
  setJobIdState: (jobId: string, state: string) => void;
};

const SECONDS_TO_UPDATE = 10;

export const AnalysisState: React.FC<AiJobStateProps> = ({ jobId, setJobIdState }) => {
  const [state, setState] = useState<string>('LOADING...');
  const { get } = useApi();

  const fetchJobState = async () => {
    const res = await get.aiJobState(jobId);
    if (res.state !== state) {
      setState(res.state);
      setJobIdState(jobId, res.state);
    }
  };

  useEffect(() => {
    fetchJobState();
    const interval = setInterval(fetchJobState, SECONDS_TO_UPDATE * 1000);    
    return () => clearInterval(interval);
  }, [state]);

  const getBadgeVariant = (state: string) => {
    switch (state.toUpperCase()) {
      case 'FAILED':
        return 'destructive';
      case 'FINISHED':
      case 'COMPLETED':
        return 'outline';
      case 'RUNNING':
        return 'default';
      case 'STARTING':
        return 'success';
      default:
        return 'secondary';
    }
  };

  return (
    <div>
      <Badge variant={getBadgeVariant(state)}>
        {state.toUpperCase() === 'FINISHED' ? 'STOPPED' : state.toUpperCase()}
      </Badge>
    </div>
  );  
};