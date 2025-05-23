import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn, getContrastColor, genRandomHexColor } from '@/utils';

interface TextBubbleProps {
  text: string;
  className?: string;
  quotes?: boolean;
}

export const TextBubbleRandom: React.FC<TextBubbleProps> = ({ text, className = '', quotes = true }) => {
  const getRandomGradient = () => `linear-gradient(135deg, ${genRandomHexColor()}, ${genRandomHexColor()})`;

  const [bgGradient, setBgGradient] = useState<string>(getRandomGradient());
  const [textColor, setTextColor] = useState<string>('#FFFFFF');

  const extractFirstColorFromGradient = (gradient: string) => {
    const match = gradient.match(/#[0-9A-Fa-f]{6}/);
    return match ? match[0] : '#FFFFFF';
  };

  useEffect(() => {
    const firstColor = extractFirstColorFromGradient(bgGradient);
    setTextColor(getContrastColor(firstColor));
  }, [bgGradient]);

  const handleHoverStart = () => {
    const newGradient = getRandomGradient();
    setBgGradient(newGradient);
  };

  return (
    <motion.div
      className={cn(
        'relative rounded-3xl px-8 py-6 transition-transform ease-in-out flex items-center justify-center text-md min-w-60 max-w-80',
        'border border-zinc-200 dark:border-zinc-800 font-semibold hover:shadow-xl dark:shadow-gray-400 cursor-default',
        className,
      )}
      style={{ backgroundImage: bgGradient, color: textColor }}
      whileHover={{ scale: 1.1 }}
      onHoverStart={handleHoverStart}
      transition={{
        duration: 0.6,
        ease: 'easeInOut',
      }}
    >
      <motion.div className="text-center relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        {quotes ? '"' : ''}
        {text}
        {quotes ? '."' : ''}
      </motion.div>
    </motion.div>
  );
};
