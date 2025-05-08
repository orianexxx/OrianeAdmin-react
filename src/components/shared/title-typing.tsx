import React from 'react';
import { motion } from 'framer-motion';

interface TitleTypingProps {
  text: string;
  color?: string;
  size?: string;
  className?: string;
}

export const TitleTyping: React.FC<TitleTypingProps> = ({ text, color = '#243D74', size = '4rem', className }) => {
  const letters = Array.from(text);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2 * i,
      },
    }),
  };

  const letterVariants = {
    hidden: { opacity: 0, y: '100%' },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.h1
      className={`flex overflow-hidden ${className}`}
      style={{ fontSize: size, lineHeight: 1.2 }}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {letters.map((letter, index) => (
        <motion.span key={index} style={{ display: 'inline-block', color }} variants={letterVariants}>
          {letter === ' ' ? '\u00A0' : letter}
        </motion.span>
      ))}
    </motion.h1>
  );
};
