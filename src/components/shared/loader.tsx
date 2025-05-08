import React from 'react';
import animationData from '@/assets/lottie/meditating.json';
import { LottieAnimation } from '@/components/shared/lottie-animation';
import { cn } from '@/utils';

interface LoaderProps {
  containerClassName?: string;
  className?: string;
  width?: string;
  height?: string;
}

export const Loader: React.FC<LoaderProps> = ({ containerClassName, className, width = '400px', height = '400px' }) => {
  return (
    <div className={cn('w-full flex justify-center items-center', containerClassName)}>
      <LottieAnimation data={animationData} width={width} height={height} className={className} />
    </div>
  );
};
