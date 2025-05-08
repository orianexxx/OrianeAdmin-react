import React from 'react';
import { Player } from '@lottiefiles/react-lottie-player';
import { cn } from '@/utils';

interface LottieProps {
  data: object;
  className?: string;
  width?: string;
  height?: string;
  autoplay?: boolean;
  loop?: boolean;
}

export const LottieAnimation: React.FC<LottieProps> = ({ data, className, width = '100%', height = 'auto', autoplay = true, loop = true }) => {
  return (
    <div className={cn('w-full flex justify-center items-center', className)}>
      <Player autoplay={autoplay} loop={loop} src={data} style={{ height, width }} />
    </div>
  );
};
