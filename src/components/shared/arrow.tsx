import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils';

type ArrowIconProps = {
  direction?: 'right' | 'left';
  className?: string;
};

export const ArrowIcon: React.FC<ArrowIconProps> = ({ direction = 'right', className }) => (
  <motion.svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn('text-gray-200 dark:text-gray-800 h-4 w-4 mt-1 ml-2 -mr-2', className)}
    style={{
      transform: direction === 'left' ? 'scaleX(-1)' : 'none',
    }}
  >
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <motion.path
      d="M5 12l14 0"
      initial={{
        strokeDasharray: '50%',
        strokeDashoffset: '50%',
      }}
      animate={{
        strokeDashoffset: 0,
      }}
      transition={{
        duration: 0.3,
        ease: 'linear',
      }}
    />
    <path d="M13 18l6 -6" />
    <path d="M13 6l6 6" />
  </motion.svg>
);
