import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, animate } from 'framer-motion';

interface NumberCounterProps {
  number: number;
  duration?: number;
  className?: string;
}

export const NumberCounter: React.FC<NumberCounterProps> = ({ number, duration = 1.5, className }) => {
  const [displayNumber, setDisplayNumber] = useState(0);
  const motionValue = useMotionValue(displayNumber);

  useEffect(() => {
    if (duration === 0) {
      setDisplayNumber(number);
    } else {
      const controls = animate(motionValue, number, {
        duration,
        ease: 'easeInOut',
        onUpdate: (latest) => {
          setDisplayNumber(Math.ceil(latest));
        },
      });
      return controls.stop;
    }
  }, [number, duration, motionValue]);

  return <motion.span className={className}>{displayNumber}</motion.span>;
};
