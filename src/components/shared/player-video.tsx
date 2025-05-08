import React, { useRef, useState } from 'react';
import ReactPlayer, { ReactPlayerProps } from 'react-player';
import { cn } from '@/utils';

interface MediaProgress {
  seconds: number;
  percentage: number;
  duration: number;
}

interface ReactPlayerProgress {
  playedSeconds: number;
  played: number;
  loadedSeconds: number;
  loaded: number;
}

interface PlayerVideoProps extends Omit<ReactPlayerProps, 'onProgress'> {
  videoSrc: string;
  startPosition?: number;
  playing?: boolean;
  onReady?: () => void;
  onPlay: () => void;
  onProgress: (progress: MediaProgress) => void;
  onDurationAvailable: (duration: number) => void;
  onEnded: () => void;
  className?: string;
}

export const PlayerVideo: React.FC<PlayerVideoProps> = ({
  videoSrc,
  startPosition = 0,
  playing = false,
  onReady,
  onPlay,
  onPause,
  onProgress,
  onDurationAvailable,
  onEnded,
  className,
  ...rest
}) => {
  const playerRef = useRef<ReactPlayer>(null);
  const [currentPosition, setCurrentPosition] = useState(startPosition);
  const [duration, setDuration] = useState(0);
  const [hasSeeked, setHasSeeked] = useState(false);

  const handleProgress = (progress: ReactPlayerProgress) => {
    setCurrentPosition(progress.playedSeconds);
    if (duration && progress.playedSeconds >= duration) {
      handleEnded();
      return;
    }
    onProgress({
      seconds: progress.playedSeconds,
      percentage: progress.played * 100,
      duration,
    });
  };

  const handlePlay = () => {
    onPlay();
  };

  const handlePause = () => {
    if (onPause && duration > 0) {
      onPause({
        seconds: currentPosition,
        percentage: (currentPosition / duration) * 100,
        duration,
      });
    }
  };

  const handleEnded = () => {
    onEnded();
    if (onPause && duration > 0) {
      onPause({
        seconds: duration,
        percentage: 100,
        duration,
      });
    }
  };

  return (
    <ReactPlayer
      ref={playerRef}
      url={videoSrc}
      width="100%"
      height="auto"
      playing={playing}
      className={cn('w-full h-80 lg:h-80 sm:rounded-tr-lg sm:rounded-tl-lg object-cover object-top bg-neutral', className)}
      onReady={() => {
        if (onReady) onReady();
        if (playerRef.current && startPosition > 0 && !hasSeeked) {
          playerRef.current.seekTo(startPosition, 'seconds');
          setHasSeeked(true);
        }
      }}
      onPlay={handlePlay}
      onPause={handlePause}
      onProgress={handleProgress}
      progressInterval={5000}
      onDuration={(durationValue) => {
        setDuration(durationValue);
        onDurationAvailable(durationValue);
      }}
      onEnded={handleEnded}
      {...rest}
    />
  );
};
