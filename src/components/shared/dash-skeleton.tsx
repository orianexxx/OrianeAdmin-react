import React from 'react';
import { genHash } from '@/utils';

export const DashSkeleton: React.FC = () => {
  return (
    <div>
      <div className="flex gap-2">
        {[...new Array(4)].map(() => (
          <div key={genHash(22)} className="h-36 w-full rounded-lg bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
        ))}
      </div>
      <div className="flex gap-2 mt-4">
        {[...new Array(2)].map(() => (
          <div key={genHash(22)} className="h-96 sm:h-[700px] w-full rounded-lg bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
        ))}
      </div>
    </div>
  );
};
