import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/utils';

interface TooltipProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export const Tooltip: React.FC<React.PropsWithChildren<TooltipProps>> = ({ children, className, title, position = 'top' }) => {
  const [hovered, setHovered] = useState(false);

  const positionClasses = {
    top: 'bottom-full mb-2',
    bottom: 'top-full mt-2',
    left: 'right-full mr-2',
    right: 'left-full ml-2',
  };

  return (
    <div
      className="relative flex items-center justify-center z-30"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => setHovered(false)}
    >
      <AnimatePresence>
        {title && hovered && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cn(
              'absolute whitespace-pre rounded-md bg-gray-100 border',
              'dark:bg-neutral-800 dark:border-neutral-900 border-gray-200',
              'dark:text-white  text-neutral-700 w-fit text-xs px-2 py-0.5',
              positionClasses[position],
              className,
            )}
          >
            {title}
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </div>
  );
};
