import React from 'react';
import { cn } from '@/utils';

export const TitleSection: React.FC<{ text: string; className?: string }> = ({ text, className }) => {


  return (
    <h2 className={cn('text-lg font-semibold text-neutral-800 hover:text-primary dark:text-neutral-200 hover:dark:text-secondary', className)}>
      {text}
    </h2>
  );
};
