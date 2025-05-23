import React from 'react';
import { motion } from 'framer-motion';
import { NumberCounter } from '@/components/shared/number-counter';
import { cn } from '@/utils';

type Position = 'top' | 'bottom' | 'left' | 'right';

interface ProgressBarProps {
  progress: number;
  legendPosition?: Position;
  color?: string;
  progressBg?: string;
  backgroundBg?: string;
  height?: string;
  duration?: number;
  counterDuration?: number;
  maxLimit?: number;
  icon?: React.ReactNode;
  className?: string;
  progressClassName?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress = 0,
  legendPosition = 'right',
  color,
  progressBg = `bg-blue-500 bg-yellow-500 bg-green-500 bg-lime-500
    bg-purple-500 bg-pink-500 bg-red-500 bg-primary bg-secondary`,
  backgroundBg = 'bg-neutral-300 dark:bg-neutral-',
  height = 'h-2',
  duration = 0.3,
  counterDuration = 0,
  maxLimit = 100,
  icon,
  className,
  progressClassName,
}) => {
  const intProgress = Math.round(Number(progress ?? 0));

  const wrapperClasses = () => {
    switch (legendPosition) {
      case 'top':
        return 'flex flex-col-reverse items-center';
      case 'bottom':
        return 'flex flex-col items-center';
      case 'left':
      case 'right':
        return 'flex items-center';
      default:
        return '';
    }
  };

  const counterClasses = () => {
    switch (legendPosition) {
      case 'top':
      case 'bottom':
        return 'mb-2 text-center mt-1';
      case 'left':
        return 'mr-2';
      case 'right':
      default:
        return 'ml-2';
    }
  };

  const legend = () => (
    <div className={counterClasses()}>
      <NumberCounter number={Math.floor(progress)} duration={counterDuration ?? duration} className="opacity-70" />
      <span className="opacity-60">
        /<span className="text-xs">{maxLimit}</span>
      </span>
    </div>
  );

  return (
    <div className={cn('w-full transition-all duration-500 ease-in-out', wrapperClasses(), className)}>
      {icon && <div className={cn(progressBg.replace('bg', 'text'), 'm-2 -mt-2 -ml-2')}>{icon}</div>}
      {legendPosition === 'left' && legend()}
      <div className={cn('flex w-full min-w-full rounded-full overflow-hidden', backgroundBg, height)}>
        <motion.div
          className={cn('h-full rounded-full', color ? '' : progressBg || 'bg-primary', progressClassName)}
          style={{
            background: color || '',
            backgroundColor: color || '',
          }}
          initial={{ width: 0 }}
          animate={{ width: intProgress > 0 ? `${intProgress}%` : '1px' }}
          transition={{ duration, ease: 'easeInOut' }}
        />
      </div>
      {(legendPosition === 'right' || legendPosition === 'bottom' || legendPosition === 'top') && legend()}
    </div>
  );
};
