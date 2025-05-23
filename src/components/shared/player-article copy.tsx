import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { SafeHTML } from '@/components/shared/html-safe';
import { findNaturalTextBreak, calculateReadingTimeInSecs } from '@/utils';

interface MediaProgress {
  seconds: number;
  percentage: number;
  duration: number;
}

interface PlayerArticleProps {
  text: string;
  playing?: boolean;
  previewLength?: number;
  onPlay?: (duration?: number) => void;
  onPause?: (progress?: MediaProgress) => void;
  onProgress?: (progress: MediaProgress) => void;
  progress?: number;
  className?: string;
}

export const PlayerArticle: React.FC<PlayerArticleProps> = ({
  text,
  playing = false,
  previewLength = 120,
  onPlay,
  onPause,
  onProgress,
  progress,
  className,
}) => {
  const [readableContent, setReadableContent] = useState<string>('');
  const [blurredContent, setBlurredContent] = useState<string>('');
  const [lastProgress, setLastProgress] = useState(progress || 0);
  const [isTrackingProgress, setIsTrackingProgress] = useState(false);
  const [duration, setDuration] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const updateContentByProgress = (progress: number) => {
    const visibleLength = Math.max(Math.floor((progress / 100) * text.length), previewLength);
    const breakpoint = findNaturalTextBreak(text, visibleLength);
    setReadableContent(text.slice(0, breakpoint));
    setBlurredContent(progress === 100 ? '' : text.slice(breakpoint));
  };

  useEffect(() => {
    const estimatedDuration = calculateReadingTimeInSecs(text);
    setDuration(estimatedDuration);
    updateContentByProgress(lastProgress);
  }, [text, previewLength]);

  useEffect(() => {
    if (playing && onPlay) {
      if (containerRef.current && contentRef.current) {
        const containerHeight = containerRef.current.clientHeight;
        const contentHeight = contentRef.current.scrollHeight;
        if (contentHeight <= containerHeight && onProgress && onPause) {
          setLastProgress(100);
          onProgress({ seconds: duration, percentage: 100, duration });
          onPause({ seconds: duration, percentage: 100, duration });
          return;
        }
      }
      onPlay(duration);
    } else if (!playing && onPause) {
      onPause({
        seconds: (lastProgress / 100) * duration,
        percentage: lastProgress,
        duration,
      });
    }
  }, [playing]);

  useEffect(() => {
    if (playing && containerRef.current) {
      const scrollPosition = (lastProgress / 100) * containerRef.current.scrollHeight;
      containerRef.current.scrollTo({
        top: scrollPosition,
        behavior: 'smooth',
      });
      setIsTrackingProgress(false);
      const trackingDelay = setTimeout(() => {
        setIsTrackingProgress(true);
      }, 1000);
      return () => clearTimeout(trackingDelay);
    } else if (!playing && lastProgress > 0 && onPause) {
      updateContentByProgress(lastProgress);
    }
  }, [playing]);

  useEffect(() => {
    const container = containerRef.current;
    const handleScroll = () => {
      if (contentRef.current && container && playing && isTrackingProgress) {
        const scrollTop = container.scrollTop;
        const scrollHeight = container.scrollHeight;
        const clientHeight = container.clientHeight;
        const currentProgress = Math.min(100, Math.max(0, (scrollTop / (scrollHeight - clientHeight)) * 100)) || 1;
        const playedSeconds = (currentProgress / 100) * duration;
        if (onProgress && currentProgress > lastProgress) {
          const roundedProgress = Math.round(currentProgress);
          setLastProgress(roundedProgress);
          updateContentByProgress(roundedProgress);
          onProgress({
            seconds: playedSeconds,
            percentage: roundedProgress,
            duration,
          });

          if (roundedProgress === 100 && onPause) {
            onPause({
              seconds: duration,
              percentage: 100,
              duration,
            });
          }
        }
      }
    };
    if (playing && isTrackingProgress) {
      handleScroll();
    }
    container?.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container?.removeEventListener('scroll', handleScroll);
    };
  }, [playing, duration, isTrackingProgress]);

  return (
    <div ref={containerRef} className="overflow-y-auto h-full">
      <motion.div
        ref={contentRef}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
        className={className}
      >
        <div className="space-y-0 p-8 pb-36">
          <SafeHTML html={readableContent} className="transition-all duration-500 ease-in-out" />
          {blurredContent && (
            <SafeHTML
              html={blurredContent}
              className={`transition-all duration-500 ease-in-out 
                ${!playing && lastProgress < 100 ? 'blur-sm' : 'blur-0'}`}
            />
          )}
        </div>
      </motion.div>
    </div>
  );
};
