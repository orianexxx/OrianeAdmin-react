import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import useApi from '@/hooks/useApi';

interface ExtractionStateProps {
  code: string;
  setExtractionState: (jobId: string, state: string) => void;
};

const SECONDS_TO_UPDATE = 10;

export const ExtractionState: React.FC<ExtractionStateProps> = ({ code, setExtractionState }) => {
  const [state, setState] = useState<string>('LOADING...');
  const { get } = useApi();

  const fetchJobState = async () => {
    const res = await get.getRunExtractVideosByCodeState(code);
    if (res.state !== state) {
      setState(res.state);
      setExtractionState(code, res.state);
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
        {state.toUpperCase()}
      </Badge>
    </div>
  );  
};