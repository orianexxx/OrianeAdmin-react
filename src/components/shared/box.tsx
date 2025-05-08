import React from 'react';
import { cn } from '@/utils';

export const Box: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  return <div className={cn('px-2 py-4 rounded-lg border border-gray-200 dark:border-gray-800', className)}>{children}</div>;
};
