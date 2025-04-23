import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { formatDuration } from '@/lib/utils';

interface JobDurationProps {
  startDate: Date;
  endDate?: Date;
  jobState: string;
}

export function JobDuration({ startDate, endDate, jobState }: JobDurationProps) {
  const [duration, setDuration] = useState<string>('');

  useEffect(() => {
    if (endDate) {
      // If we have an end date, just calculate the duration once
      setDuration(formatDuration(new Date(startDate), new Date(endDate)));
      return;
    }
    // If no end date, update every second
    const interval = setInterval(() => {
      setDuration(formatDuration(new Date(startDate), new Date()));
    }, 1000);
    return () => clearInterval(interval);
  }, [startDate, endDate, jobState]);

  return (
    <div className="flex items-center gap-1 w-full justify-center">
      <Clock className="h-4 w-4" />
      <div className="text-sm ml-2">{duration}</div>
    </div>
  );
}
