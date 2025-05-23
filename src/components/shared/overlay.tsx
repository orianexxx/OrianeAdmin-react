import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils';

export const Overlay: React.FC<{ className?: string; light?: boolean }> = ({ className, light = false }) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
        backdropFilter: 'blur(10px)',
      }}
      exit={{
        opacity: 0,
        backdropFilter: 'blur(0px)',
      }}
      className={cn(
        'fixed inset-0 h-full w-full bg-opacity-50 z-50',
        className,
        light ? 'bg-white/50 dark:bg-black/50' : 'bg-black/50 dark:bg-white/50',
      )}
    ></motion.div>
  );
};
