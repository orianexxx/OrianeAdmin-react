import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { formatDuration } from '@/lib/utils';

interface AiJobRunDurationProps {
  startDate: Date;
  endDate: Date | null;
}

export function AiJobRunDuration({ startDate, endDate }: AiJobRunDurationProps) {
  const [duration, setDuration] = useState<string>('');

  useEffect(() => {
    if (endDate) {
      setDuration(formatDuration(new Date(startDate), new Date(endDate)));
      return;
    }
    const interval = setInterval(() => {
      setDuration(formatDuration(new Date(startDate), new Date()));
    }, 1000);
    return () => clearInterval(interval);
  }, [startDate, endDate]);

  return (
    <div className="flex items-center justify-start">
      <Clock className="h-3 w-3" />
      <div className="text-xs ml-2">{duration}</div>
    </div>
  );
}
