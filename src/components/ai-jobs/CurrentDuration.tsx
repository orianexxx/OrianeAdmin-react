import { useState, useEffect } from 'react';
import { formatDuration } from '@/lib/utils';

interface CurrentDurationProps {
  startDate: Date;
  endDate?: Date;
}

export function CurrentDuration({ startDate, endDate }: CurrentDurationProps) {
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
  }, [startDate, endDate]);

  return <div className="text-sm text-gray-600">{duration}</div>;
}
