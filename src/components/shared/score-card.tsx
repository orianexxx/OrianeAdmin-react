import React, { useRef } from 'react';
import { cn } from '@/utils';

export const ScoreCard: React.FC<{
  title: string;
  value: number;
  icon?: React.ReactNode;
  style?: object;
  className?: string;
  classTitle?: string;
  classProgress?: string;
  classIcon?: string;
  classValue?: string;
  totalNumber?: number;
  onClick?: () => void;
  isCard?: boolean;
}> = ({ title, value, icon, style, className, classTitle, classProgress, classIcon, classValue, totalNumber = 100, onClick, isCard = true }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !titleRef.current || !iconRef.current || !progressRef.current || !scoreRef.current) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const intensity = isCard ? 6 : 3;
    const x = (e.clientX - left - width / 2) / (11 - intensity);
    const y = (e.clientY - top - height / 2) / (11 - intensity);
    cardRef.current.style.transform = `rotateY(${x}deg) rotateX(${-y}deg)`;

    if (isCard) {
      titleRef.current.style.transform = `translateY(120px) translateZ(30px) scale(1.15)`;
      titleRef.current.style.textShadow = '2px 2px 8px rgba(0, 0, 0, 0.3)';
      iconRef.current.style.transform = `translateZ(-50px) scale(1.4)`;
      progressRef.current.style.transform = `translateY(-20px) translateZ(-40px) scale(1.2)`;
      progressRef.current.style.boxShadow = '0px 4px 15px rgba(0, 0, 0, 0.1)';
      scoreRef.current.style.transform = `translateY(400px) translateZ(-40px) scale(1.1)`;
      scoreRef.current.style.textShadow = '2px 2px 8px rgba(0, 0, 0, 0.3)';
    } else {
      iconRef.current.style.transform = `translateZ(20px) scale(1.2)`;
      titleRef.current.style.transform = `translateZ(10px)`;
      scoreRef.current.style.transform = `translateZ(10px)`;
    }
  };

  const handleMouseLeave = () => {
    if (!cardRef.current || !titleRef.current || !iconRef.current || !progressRef.current || !scoreRef.current) return;
    cardRef.current.style.transform = 'rotateY(0deg) rotateX(0deg)';
    titleRef.current.style.transform = 'translateZ(0px) scale(1)';
    titleRef.current.style.textShadow = 'none';
    iconRef.current.style.transform = 'translateZ(0px) scale(1)';
    progressRef.current.style.transform = 'translateZ(0px) scale(1)';
    progressRef.current.style.boxShadow = 'none';
    scoreRef.current.style.transform = 'translateZ(0px) scale(1)';
    scoreRef.current.style.textShadow = 'none';
  };

  return (
    <div
      ref={cardRef}
      className={cn('p-4 w-[150px] border rounded-lg bg-primary text-center cursor-pointer', className)}
      style={{
        ...style,
        perspective: '1000px',
        overflow: 'visible',
        transition: 'transform 0.3s ease', // Apply transition once
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
    >
      {isCard ? (
        <div className="">
          <div
            ref={titleRef}
            className={cn('text-white text-sm pb-4 text-center', classTitle)}
            style={{ transition: 'transform 0.3s ease, text-shadow 0.3s ease' }}
          >
            {title}
          </div>
          <div
            ref={progressRef}
            className="radial-progress text-white/20 text-semibold ease-in-out transition-transform duration-500"
            style={{ '--value': 100, cursor: 'pointer' } as React.CSSProperties}
            role="progress"
          >
            <div className={cn('radial-progress text-secondary text-semibold', classProgress)} style={{ '--value': value } as React.CSSProperties}>
              <div ref={iconRef} className={classIcon} style={{ transition: 'transform 0.3s ease' }}>
                {icon}
              </div>
            </div>
          </div>
          <div
            ref={scoreRef}
            className={cn('text-white text-md uppercase mt-2', classValue)}
            style={{ transition: 'transform 0.3s ease, text-shadow 0.3s ease' }}
          >
            {value}
            <span className="text-sm">/{totalNumber}</span>
          </div>
        </div>
      ) : (
        <div className={cn('flex items-center justify-center', className)}>
          <div
            ref={progressRef}
            className="radial-progress text-white/20 text-semibold ease-in-out transition-transform duration-500"
            style={{ '--value': 100, cursor: 'pointer' } as React.CSSProperties}
            role="progress"
          >
            <div className={cn('radial-progress text-secondary text-semibold', classProgress)} style={{ '--value': value } as React.CSSProperties}>
              <div ref={iconRef} className={classIcon}>
                {icon}
              </div>
            </div>
          </div>
          <div className="absolute sm:relative mx-2">
            <div ref={titleRef} className={cn('text-white text-lg hidden sm:block', classTitle)} style={{ transition: 'transform 0.3s ease' }}>
              {title}
            </div>
            <div
              ref={scoreRef}
              className={cn('text-white text-md uppercase', classValue)}
              style={{ transition: 'transform 0.3s ease, text-shadow 0.3s ease' }}
            >
              {value}
              <span className="text-sm">/{totalNumber}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
