import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import useApi from '@/hooks/useApi';

interface AiJobStateProps {
  jobId: string;
};

export const AiJobState: React.FC<AiJobStateProps> = ({ jobId }) => {
  const [state, setState] = useState<string>('STARTING');
  const { get } = useApi();

  const fetchJobState = async () => {
    const res = await get.aiJobState(jobId);
    setState(res.state);
  };

  useEffect(() => {
    fetchJobState();
    const interval = setInterval(fetchJobState, 10000);    
    return () => clearInterval(interval);
  }, []);

  return (
    <Badge variant={state === 'RUNNING' ? 'default' : 'outline'}>
      {state}
    </Badge>
  );
};