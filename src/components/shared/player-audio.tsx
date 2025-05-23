import React, { useCallback, useEffect, useRef, useState } from 'react';
import { IconArrowBackUp, IconArrowForwardUp, IconPlayerPause, IconPlayerPlay } from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { throttle } from 'lodash';
import { cn } from '@/utils';

interface MediaProgress {
  seconds: number;
  percentage: number;
  duration: number;
}

interface PlayerAudioProps {
  audioSrc: string;
  playing?: boolean;
  color?: string;
  className?: string;
  progress?: number;
  percentageBase?: number;
  jumpingSeconds?: number;
  onDurationAvailable: (duration: number) => void;
  onProgress?: (progress: MediaProgress) => void;
  onEnded: () => void;
}

export const PlayerAudio: React.FC<PlayerAudioProps> = ({
  audioSrc,
  playing,
  color,
  className,
  progress = 0,
  percentageBase = 100,
  jumpingSeconds = 5,
  onDurationAvailable,
  onProgress,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(playing ?? false);
  const [progressState, setProgressState] = useState(progress);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isActiveBack, setIsActiveBack] = useState(false);
  const [isActiveForward, setIsActiveForward] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      if (playing) {
        audioRef.current.play();
        setIsPlaying(true);
      } else {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    }
  }, [playing]);

  const handleProgress = useCallback(
    throttle((progress: MediaProgress): void => {
      if (onProgress) onProgress(progress);
    }, 5000),
    [],
  );

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setTimeout(() => {
        const current = audioRef.current!.currentTime;
        const newProgress = (current / duration) * percentageBase;
        setCurrentTime(current);
        setProgressState(newProgress);
        handleProgress({
          seconds: current,
          percentage: newProgress,
          duration,
        });
      });
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
      onDurationAvailable(audioRef.current.duration);
      const startTime = (progress / percentageBase) * audioRef.current.duration;
      audioRef.current.currentTime = startTime;
      setCurrentTime(startTime);
      setProgressState(progress);
    }
  };

  const handleProgressClick = (e: React.MouseEvent) => {
    if (progressBarRef.current && audioRef.current) {
      const rect = progressBarRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickPercentage = (clickX / rect.width) * percentageBase;
      const newTime = (clickPercentage / percentageBase) * duration;
      audioRef.current.currentTime = newTime;
      setProgressState(clickPercentage);
      setCurrentTime(newTime);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setProgressState(100);
  };

  const skipBack = () => {
    if (audioRef.current) {
      const newTime = Math.max(audioRef.current.currentTime - jumpingSeconds, 0);
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
      setProgressState((newTime / duration) * percentageBase);
    }
  };

  const skipForward = () => {
    if (audioRef.current) {
      const newTime = Math.min(audioRef.current.currentTime + jumpingSeconds, duration);
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
      setProgressState((newTime / duration) * percentageBase);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div
      className={cn('w-full p-4 bg-neutral-100 text-neutral-900 rounded-full shadow-xl shadow-neutral-700/10 dark:shadow-neutral-200/10', className)}
    >
      <audio
        ref={audioRef}
        src={audioSrc}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        className="hidden"
      />
      <div className="flex items-center space-x-4 p-2 pr-4">
        <button
          onClick={togglePlayPause}
          className={cn(
            'text-3xl p-2 rounded-full text-white transition duration-300 border border-transparent',
            !color && 'bg-primary hover:border-secondary',
          )}
          style={{
            background: color ? color : '',
            backgroundColor: color ? color : '',
          }}
        >
          {isPlaying ? <IconPlayerPause /> : <IconPlayerPlay />}
        </button>
        <div className="flex-grow relative">
          {progressState !== percentageBase && (
            <motion.span
              className={cn('absolute left-0 text-sm transform -translate-x-1/2 -mt-3 pr-4', progressState === 0 ? 'pr-0 pl-2' : '')}
              animate={{ left: `${progressState}%` }}
              transition={{ ease: 'linear', duration: 0.2 }}
            >
              {formatTime(currentTime)}
            </motion.span>
          )}
          <span className="absolute right-0 text-sm -mt-3 -mr-[7px]">{formatTime(duration)}</span>
          <div ref={progressBarRef} className="w-full bg-gray-400 rounded-full h-2 mt-4 relative cursor-pointer" onClick={handleProgressClick}>
            <motion.div
              className={cn(!color ? 'bg-secondary' : '', 'h-2 rounded-full')}
              style={{
                background: color ? color : '',
                backgroundColor: color ? color : '',
              }}
              animate={{ width: `${progressState * (100 / percentageBase)}%` }}
              transition={{ ease: 'linear', duration: 0.2 }}
            ></motion.div>
          </div>
          <div className="absolute inset-x-0 flex justify-center -bottom-11 space-x-4 -ml-8">
            <button
              onClick={skipBack}
              className={cn(
                'bg-neutral-100 p-1 h-8 rounded-full text-gray-600',
                'transition duration-300 hover:shadow-inner',
                !color && 'active:text-secondary',
              )}
              style={{ color: isActiveBack ? color : '' }}
              onMouseDown={() => setIsActiveBack(true)}
              onMouseUp={() => setIsActiveBack(false)}
              onMouseLeave={() => setIsActiveBack(false)}
            >
              <IconArrowBackUp className="w-6" />
            </button>
            <button
              onClick={skipForward}
              className={cn(
                'bg-neutral-100 p-1 h-8 rounded-full text-gray-600',
                'transition duration-300 hover:shadow-inner',
                !color && 'active:text-secondary',
              )}
              style={{ color: isActiveForward ? color : '' }}
              onMouseDown={() => setIsActiveForward(true)}
              onMouseUp={() => setIsActiveForward(false)}
              onMouseLeave={() => setIsActiveForward(false)}
            >
              <IconArrowForwardUp />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
