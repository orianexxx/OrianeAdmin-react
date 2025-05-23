import React from 'react';
import { cn, genRandomImage } from '@/utils';

interface BubbleImageProps {
  text: string;
  imageSrc?: string;
  textColor?: string;
  className?: string;
  quotes?: boolean;
}

export const TextBubbleImage: React.FC<BubbleImageProps> = ({
  text,
  imageSrc = genRandomImage(),
  textColor = 'text-white dark:text-black',
  className = '',
  quotes = true,
}) => {
  return (
    <div
      className={cn(
        `relative rounded-xl overflow-hidden ${textColor} flex items-center justify-center text-md min-w-60 max-w-80`,
        'transition-all duration-700 ease-in-out transform hover:scale-[1.07]',
        'border border-gray-500/50 hover:shadow-lg',
        'group',
        className,
      )}
    >
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-in-out transform group-hover:scale-125"
        style={{ backgroundImage: `url(${imageSrc})` }}
      ></div>
      <div className="absolute inset-0 bg-black dark:bg-white opacity-40"></div>
      <div className="text-center relative z-10 px-8 py-6 font-semibold transform transition-transform duration-700 ease-in-out hover:-translate-x-1 hover:-rotate-1">
        {quotes ? '"' : ''}
        {text}
        {quotes ? '."' : ''}
      </div>
    </div>
  );
};
