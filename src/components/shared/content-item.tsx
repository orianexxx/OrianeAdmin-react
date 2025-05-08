import React from 'react';
import { IconPlayerPlayFilled, IconCheck, IconHeart } from '@tabler/icons-react';
import { cn } from '@/utils';

interface ContentItemProps {
  imgSrc: string;
  title: string;
  duration: string;
  state: '' | 'started' | 'completed';
  watched: string;
  progress: number;
  onPlayClick?: () => void;
  className?: string;
  color?: string;
}

export const ContentItem: React.FC<ContentItemProps> = ({ imgSrc, title, duration, state, watched, progress, onPlayClick, className, color }) => {
  return (
    <div
      className={cn(
        'flex items-center justify-between p-4 rounded-lg shadow-md max-w-md cursor-pointer',
        state === 'completed'
          ? 'bg-green-100 border-green-300 rounded-3xl'
          : 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700',
        state === 'started' && 'rounded-3xl',
        className,
      )}
    >
      <div className="flex-shrink-0">
        {state === '' || state === 'started' ? (
          <ContentIcon src={imgSrc} alt={title} color={color} square={!state ? true : false} />
        ) : (
          <div className="h-12 w-12 rounded-full bg-green-500 flex items-center justify-center">
            <IconCheck className="text-white" />
          </div>
        )}
      </div>
      <div className="ml-4 flex-grow">
        <p className="text-sm max-w-44 xl:max-w-full pr-2 font-semibold text-gray-900 dark:text-white">{title}</p>
        <p className={cn('text-xs', state === 'completed' ? 'text-green-700' : 'text-gray-500 dark:text-gray-400')}>
          {state === 'completed' ? (
            'Completed'
          ) : state === 'started' ? (
            <div>
              <span>{watched}</span>/{duration}
            </div>
          ) : (
            <div>{duration}</div>
          )}
        </p>
        {state === 'started' && (
          <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
            <div className="bg-secondary h-2 rounded-full" style={{ width: `${progress}%` }}></div>
          </div>
        )}
      </div>
      {state !== 'completed' && (
        <button
          onClick={onPlayClick}
          className="flex items-center justify-center h-10 w-10 rounded-full bg-primary text-white focus:outline-none ml-4"
        >
          <IconPlayerPlayFilled />
        </button>
      )}
    </div>
  );
};

const ContentIcon: React.FC<{ src: string; alt: string; color?: string; square?: boolean }> = ({ src, alt, color, square }) => {
  return (
    <>
      {src ? (
        <img src={src} alt={alt} className={cn('h-12 w-12 object-cover', square ? 'rounded-lg' : 'rounded-full')} />
      ) : (
        <div className={cn('h-12 w-12 flex justify-center items-center object-cover', square ? 'rounded-lg' : 'rounded-full', color)}>
          <IconHeart className="m-2" />
        </div>
      )}
    </>
  );
};
