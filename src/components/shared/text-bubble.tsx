import React from 'react';
import { cn } from '@/utils';

interface BubbleProps {
  text: string;
  bgFromColor?: string;
  bgToColor?: string;
  textColor?: string;
  className?: string;
  quotes?: boolean;
}

export const TextBubble: React.FC<BubbleProps> = ({
  text,
  bgFromColor = 'from-primary',
  bgToColor = 'to-secondary',
  textColor = 'text-white',
  className = '',
  quotes = true,
}) => {
  return (
    <div
      className={cn(
        `relative rounded-xl px-8 py-6 ${textColor} flex items-center justify-center text-sm min-w-60 max-w-80`,
        `bg-gradient-to-tr ${bgFromColor} ${bgToColor}`,
        'transition-all duration-700 ease-in-out transform hover:scale-[1.07]',
        'border border-gray-500/50 hover:shadow-lg',
        className,
      )}
    >
      <div className="text-center relative z-10 transform transition-transform duration-700 ease-in-out hover:-translate-x-1 hover:-rotate-1">
        {quotes ? '"' : ''}
        {text}
        {quotes ? '."' : ''}
      </div>
    </div>
  );
};
