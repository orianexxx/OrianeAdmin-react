import { useState, useEffect } from 'react';
import { formatDuration } from '@/lib/utils';
// import { Clock } from 'lucide-react';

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
      {/* <Clock className="h-4 w-4 text-gray-400" /> */}
      <div className="text-sm text-gray-600">🕒 {duration}</div>
    </div>
  );
}
