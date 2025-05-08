import React, { useEffect, useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { throttle } from 'lodash';
import { SafeHTML } from '@/components/shared/html-safe';
import { cn, findNaturalTextBreak, calculateReadingTimeInSecs } from '@/utils';

interface MediaProgress {
  seconds: number;
  percentage: number;
  duration: number;
}

interface PlayerArticleProps {
  text: string;
  playing?: boolean;
  previewLength?: number;
  onDurationAvailable: (duration: number) => void;
  onProgress?: (progress: MediaProgress) => void;
  progress?: number;
  className?: string;
}

export const PlayerArticle: React.FC<PlayerArticleProps> = ({
  text,
  playing = false,
  previewLength = 120,
  onDurationAvailable,
  onProgress,
  className,
}) => {
  const [readableContent, setReadableContent] = useState<string>('');
  const [blurredContent, setBlurredContent] = useState<string>('');
  const [lastProgress, setLastProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const breakPoint = findNaturalTextBreak(text, previewLength);
    const preview = text.slice(0, breakPoint);
    const rest = text.slice(breakPoint);
    setReadableContent(preview);
    setBlurredContent(rest);
    const estimatedDuration = calculateReadingTimeInSecs(text);
    setDuration(estimatedDuration);
    onDurationAvailable(estimatedDuration);
  }, [text, previewLength]);

  useEffect(() => {
    if (playing && containerRef.current) {
      const scrollPosition = (lastProgress / 100) * containerRef.current.scrollHeight;
      containerRef.current.scrollTo({
        top: scrollPosition,
        behavior: 'smooth',
      });
    } else if (!playing && lastProgress > 0) {
      const visibleLength = Math.max(Math.floor((lastProgress / 100) * text.length), previewLength);
      setReadableContent(text.slice(0, visibleLength));
      setBlurredContent(text.slice(visibleLength));
    }
  }, [playing]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !playing) return;
    const hasScroll = container.scrollHeight > container.clientHeight;
    if (!hasScroll) {
      handleProgress({
        seconds: duration,
        percentage: 100,
        duration,
      });
    } else {
      const handleScroll = () => {
        const scrollTop = container.scrollTop;
        const scrollHeight = container.scrollHeight;
        const clientHeight = container.clientHeight;
        const currentProgress = Math.min(100, Math.max(0, (scrollTop / (scrollHeight - clientHeight)) * 100)) || 1;
        const playedSeconds = (currentProgress / 100) * duration;
        if (currentProgress > lastProgress) {
          const roundedProgress = Math.round(currentProgress);
          setLastProgress(roundedProgress);
          handleProgress({
            seconds: playedSeconds,
            percentage: roundedProgress,
            duration,
          });
        }
      };
      handleScroll();
      container.addEventListener('scroll', handleScroll, { passive: true });
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [playing, duration]);

  const handleProgress = useCallback(
    throttle((progress: MediaProgress): void => {
      if (onProgress) onProgress(progress);
    }, 5000),
    [],
  );

  return (
    <div ref={containerRef} className={cn('h-full', playing ? 'overflow-y-auto' : 'overflow-y-hidden')}>
      <motion.div
        ref={contentRef}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
        className={className}
      >
        <div className="space-y-0 p-4 pt-0 text-justify">
          <SafeHTML html={readableContent} className={cn('transition-all duration-500 ease-in-out')} />
          {blurredContent && (
            <SafeHTML html={blurredContent} className={cn('transition-all duration-500 ease-in-out', playing ? 'blur-0' : 'blur-sm')} />
          )}
        </div>
      </motion.div>
    </div>
  );
};
