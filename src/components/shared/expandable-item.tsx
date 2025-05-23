import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { IconX, IconCircleCheck, IconPlayerPlayFilled, IconPlayerPauseFilled } from '@tabler/icons-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ButtonIcon } from '@/components/shared/button-icon';
import { PlayerArticle } from '@/components/shared/player-article';
import { PlayerAudio } from '@/components/shared/player-audio';
import { PlayerVideo } from '@/components/shared/player-video';
import { ProgressBar } from '@/components/shared/progress-bar';
import { Spinner } from '@/components/shared/spinner';
import { TextLimit } from '@/components/shared/text-limit';
import useImageFetch from '@/hooks/useImageFetch';
import useOutsideClick from '@/hooks/useOutsideClick';
import { cn } from '@/utils';

interface MediaProgress {
  seconds: number;
  percentage: number;
  duration: number;
}

interface ExpandableItemProps {
  contentId: string;
  title: string;
  description: string;
  imgSrc: string;
  color: string;
  textStart: string;
  textPlay: string;
  textPause: string;
  textContinue: string;
  textFinished: string;
  onDurationAvailable: (duration: number) => void;
  onProgress: (progress: MediaProgress) => void | Promise<void>;
  onClose?: VoidFunction;
  startVideoSeconds?: number;
  videoSrc?: string | null;
  audioSrc?: string | null;
  articleSrc?: string | null;
  articlePreviewLength?: number;
  progression?: number;
  isCard?: boolean;
  descriptionLimit?: number;
  className?: string;
  classNameTitle?: string;
  classNameTitleClose?: string;
  classNameDescription?: string;
  icon?: React.ReactNode;
  imageFooter?: React.ReactNode | (() => React.ReactNode);
  content?: React.ReactNode | (() => React.ReactNode);
  contentHeader?: React.ReactNode | (() => React.ReactNode);
  contentClassName?: string;
  modalMinHeight?: string;
  videoHeight?: string;
  borderCard?: boolean;
  borderCardOnHover?: boolean;
  borderCardWhenOpen?: boolean;
  buttonClassName?: string;
  buttonOpenClassName?: string;
  bgButton?: boolean;
  bgButtonOnHover?: boolean;
  borderButton?: boolean;
  borderButtonOnHover?: boolean;
  bgButtonOpen?: boolean;
  bgButtonOpenOnHover?: boolean;
  borderButtonOpen?: boolean;
  borderButtonOpenOnHover?: boolean;
  transitionDelay?: number | string;
  imgHoveringZoomIn?: number | string | boolean;
  imgRounded?: boolean;
  progressEffectMs?: number;
}

export const ExpandableItem: React.FC<ExpandableItemProps> = ({
  contentId,
  title,
  description,
  descriptionLimit = 140,
  imgSrc,
  color,
  textStart,
  textPlay,
  textPause,
  textContinue,
  textFinished,
  onDurationAvailable,
  onProgress,
  onClose,
  startVideoSeconds = 0,
  videoSrc,
  audioSrc,
  articleSrc,
  articlePreviewLength = 300,
  progression = 0,
  isCard = false,
  className,
  classNameTitle,
  classNameTitleClose,
  classNameDescription,
  icon,
  imageFooter,
  contentHeader,
  content,
  contentClassName,
  modalMinHeight = '90%',
  videoHeight = '280px',
  borderCard,
  borderCardOnHover,
  borderCardWhenOpen,
  buttonClassName = '',
  buttonOpenClassName = '',
  bgButton,
  bgButtonOnHover,
  borderButton,
  borderButtonOnHover,
  bgButtonOpen,
  bgButtonOpenOnHover,
  borderButtonOpen,
  borderButtonOpenOnHover,
  transitionDelay = 0.6,
  imgHoveringZoomIn,
  imgRounded,
  progressEffectMs = 0,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mediaDuration, setMediaDuration] = useState(0);
  const [mediaProgress, setMediaProgress] = useState<MediaProgress>();
  const [isVideoReady, setIsVideoReady] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const { localImageUrl } = useImageFetch(imgSrc);

  useOutsideClick(ref, () => setIsOpen(false));

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKeyDown);
    } else {
      document.body.style.overflow = 'auto';
      window.removeEventListener('keydown', onKeyDown);
      setIsPlaying(false);
      if (onClose) onClose();
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (videoSrc) {
      setIsVideoReady(false);
    }
  }, [videoSrc]);

  const contentNode = useMemo(() => (typeof content === 'function' ? content() : content), [content]);

  const clickButton = () => {
    if (isVideoReady && mediaProgress) handleProgress(mediaProgress);
    setIsPlaying((prev) => !prev);
  };

  const handleDurationAvailable = (duration: number): void => {
    setMediaDuration(duration);
    onDurationAvailable(duration);
  };

  const handleProgress = (progress: MediaProgress): void => {
    setMediaProgress(progress);
    onProgress(progress);
  };

  return (
    <div id={contentId} key={id} className={className}>
      <motion.div
        layoutId={`card-${title}-${id}`}
        onClick={() => setIsOpen(true)}
        className={cn(
          'p-4 flex flex-col justify-between items-center bg-neutral-100 dark:bg-neutral-800',
          'hover:bg-neutral-50 hover:dark:bg-neutral-900 rounded-xl cursor-pointer',
          isCard ? 'max-w-72' : 'md:flex-row min-w-80',
          progression && 'shadow-xl',
          progression === 100 && '!opacity-80 !bg-neutral-50',
        )}
        style={{
          border: 'none',
          boxShadow: progression === 100 ? 'none' : progression ? `0 0 0 2px ${color}` : borderCard ? `0 0 0 1px ${color}` : 'none',
          ...(borderCardOnHover && {
            transition: `box-shadow ${transitionDelay}s`,
          }),
        }}
        onMouseEnter={(e) => {
          if (borderCardOnHover && !progression) e.currentTarget.style.boxShadow = `0 0 0 1px ${color}`;
        }}
        onMouseLeave={(e) => {
          if (borderCardOnHover && !progression) e.currentTarget.style.boxShadow = 'none';
        }}
      >
        <div className={cn('flex gap-4 w-full', isCard ? 'flex-col items-center' : 'md:flex-row min-h-16 items-center')}>
          {localImageUrl ? (
            <div
              className={cn(
                'min-w-16 min-h-16 flex items-center overflow-hidden',
                isCard ? 'w-64 h-64' : 'w-16 h-16',
                imgRounded ? 'rounded-full' : 'rounded-lg',
              )}
            >
              <img
                src={localImageUrl}
                alt={title}
                className={cn(
                  'object-cover transition-transform duration-1000 ease-in-out',
                  isCard ? 'w-64 h-64' : 'h-16 w-16',
                  imgHoveringZoomIn
                    ? `hover:scale-${
                        typeof imgHoveringZoomIn === 'string' || typeof imgHoveringZoomIn === 'number'
                          ? imgHoveringZoomIn
                          : imgHoveringZoomIn
                            ? '105'
                            : '100'
                      }`
                    : '',
                )}
              />
            </div>
          ) : (
            <Spinner color={color} className={isCard ? 'w-64 h-64' : 'w-52 h-52 sm:w-20 sm:h-20 lg:w-14 lg:h-14'} />
          )}
          <div className="w-full">
            <motion.h3
              layoutId={`title-${title}-${id}`}
              className={cn(
                'font-medium text-neutral-800 dark:text-neutral-200',
                isCard ? 'text-center min-h-12' : 'text-left min-w-44',
                classNameTitleClose,
              )}
            >
              {title}
            </motion.h3>
            {isCard && (
              <motion.p
                layoutId={`description-${description}-${id}`}
                className={cn('text-neutral-600 dark:text-neutral-400 text-center mt-3 min-h-20 text-sm', classNameDescription)}
              >
                <TextLimit text={description} limit={descriptionLimit} className="text-justify" />
              </motion.p>
            )}
            {!!progression && (
              <div className="w-full pr-10">
                <ProgressBar
                  progress={progression || 0}
                  legendPosition="right"
                  className={cn('mt-4 px-1', progression === 100 ? 'pr-4' : '')}
                  color={color}
                  duration={progressEffectMs}
                />
              </div>
            )}
          </div>
        </div>
        <ButtonIcon
          id={`button-${title}-${id}`}
          color={color}
          icon={!progression ? icon : progression === 100 ? <IconCircleCheck /> : icon || <IconPlayerPlayFilled />}
          text={!progression ? textStart : progression === 100 ? textFinished : textContinue}
          className={cn(isCard ? '!mt-4 !mb-2' : 'mt-2 ml-4 sm:my-0', progression && '!text-white', buttonClassName)}
          bgColor={progression ? true : bgButton}
          bgColorOnHover={bgButtonOnHover}
          border={borderButton}
          borderOnHover={borderButtonOnHover}
          transitionDelay={transitionDelay}
          onClick={clickButton}
        />
      </motion.div>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/20 h-full w-full" />
            <div className={cn('fixed inset-0 grid place-items-center z-[9999]')}>
              <motion.button
                key={`button-${title}-${id}`}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{
                  opacity: 0,
                  transition: { duration: 0.05 },
                }}
                className="flex absolute z-50 top-4 right-4 md:hidden items-center
                  justify-center bg-white dark:bg-neutral-900 rounded-full h-6 w-6"
                onClick={() => setIsOpen(false)}
              >
                <IconX />
              </motion.button>
              <motion.div
                layoutId={`card-${title}-${id}`}
                ref={ref}
                className="w-full md:w-[600px] h-full md:h-[90%] flex flex-col
                  bg-white dark:bg-neutral-900 rounded-0 md:rounded-3xl overflow-hidden"
                style={{
                  border: 'none',
                  boxShadow: borderCardWhenOpen ? `0 0 0 1px ${color}` : 'none',
                  minHeight: modalMinHeight ? modalMinHeight : '',
                }}
              >
                {contentHeader && (
                  <div className="p-4 border-b dark:border-neutral-700">{typeof contentHeader === 'function' ? contentHeader() : contentHeader}</div>
                )}
                <div>
                  {videoSrc && isPlaying ? (
                    <PlayerVideo
                      videoSrc={videoSrc}
                      width="100%"
                      height={videoHeight}
                      controls={true}
                      playing={isPlaying}
                      className="w-full h-80 lg:h-80 sm:rounded-tr-lg sm:rounded-tl-lg object-cover object-top"
                      startPosition={startVideoSeconds}
                      onReady={() => setIsVideoReady(true)}
                      onPlay={() => setIsPlaying(true)}
                      onProgress={handleProgress}
                      onDurationAvailable={handleDurationAvailable}
                      onEnded={() => handleProgress({ seconds: mediaDuration, percentage: 100, duration: mediaDuration })}
                    />
                  ) : (
                    localImageUrl && (
                      <div className="relative">
                        <img
                          width={200}
                          height={200}
                          src={localImageUrl}
                          alt={title}
                          className="w-full h-80 lg:h-80 sm:rounded-tr-lg sm:rounded-tl-lg object-cover object-top"
                        />
                        <div className="absolute inset-0 flex flex-col items-center justify-center z-50 pointer-events-none px-8">
                          <motion.h3 layoutId={`title-${title}-${id}`} className="text-white font-bold text-2xl lg:text-4xl text-center">
                            {title}
                          </motion.h3>
                        </div>
                        <div className="absolute bottom-6 w-full flex justify-center z-50 pointer-events-none">
                          {typeof imageFooter === 'function' ? imageFooter() : imageFooter}
                        </div>
                        <div className="absolute inset-0 bg-black opacity-50 z-40"></div>
                      </div>
                    )
                  )}
                </div>
                <div
                  className="flex justify-between items-start p-4 bg-white/30 backdrop-blur-md
                    backdrop-brightness-125 border border-white/20"
                >
                  <div className={cn('w-full flex', progression ? 'justify-between' : 'justify-end')}>
                    <div className="w-full">
                      <div className={cn('w-full pr-12 bg-transparent', progression === 100 ? 'pr-16' : '')}>
                        <ProgressBar progress={progression} className="mt-4 px-2 pr-5" color={color} duration={progressEffectMs} />
                      </div>
                    </div>
                    <ButtonIcon
                      id={`button-${title}-${id}`}
                      color={color}
                      icon={
                        !progression ? (
                          icon
                        ) : progression === 100 ? (
                          <IconCircleCheck />
                        ) : isPlaying ? (
                          <IconPlayerPauseFilled />
                        ) : (
                          <IconPlayerPlayFilled />
                        )
                      }
                      text={!progression ? textStart : progression === 100 ? textFinished : isPlaying ? textPause : textContinue || textPlay}
                      className={buttonOpenClassName}
                      bgColor={bgButtonOpen}
                      bgColorOnHover={bgButtonOpenOnHover}
                      border={borderButtonOpen}
                      borderOnHover={borderButtonOpenOnHover}
                      transitionDelay={transitionDelay}
                      onClick={clickButton}
                    />
                  </div>
                </div>
                {!localImageUrl && !audioSrc && (
                  <div className="w-full text-center">
                    <motion.h3
                      layoutId={`title-${title}-${id}`}
                      className={cn('font-bold text-neutral-700 dark:text-neutral-200 pt-4', classNameTitle)}
                    >
                      {title}
                    </motion.h3>
                  </div>
                )}
                {audioSrc && isPlaying && (
                  <motion.div
                    className="px-8 mt-4"
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 50, opacity: 0 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  >
                    <PlayerAudio
                      audioSrc={audioSrc}
                      playing={isPlaying}
                      color={color}
                      progress={progression}
                      onDurationAvailable={handleDurationAvailable}
                      onProgress={handleProgress}
                      onEnded={() => handleProgress({ seconds: mediaDuration, percentage: 100, duration: mediaDuration })}
                    />
                  </motion.div>
                )}
                <div className="flex-grow min-h-0 h-full">
                  <motion.div
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={cn(
                      `text-neutral-600 text-xs md:text-sm lg:text-base min-h-40
                      flex items-start gap-4 dark:text-neutral-400 h-full p-4 pb-8`,
                      contentClassName,
                    )}
                    style={{ overflowY: 'auto' }}
                  >
                    {articleSrc ? (
                      <PlayerArticle
                        text={articleSrc}
                        playing={isPlaying}
                        previewLength={articlePreviewLength}
                        progress={progression}
                        onDurationAvailable={handleDurationAvailable}
                        onProgress={handleProgress}
                      />
                    ) : videoSrc || audioSrc ? (
                      <div className="p-4 pb-8">{contentNode}</div>
                    ) : (
                      contentNode
                    )}
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
