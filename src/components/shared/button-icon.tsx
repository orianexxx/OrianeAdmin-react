import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils';

interface ButtonIconProps {
  id?: string;
  text: string;
  icon?: React.ReactNode;
  color?: string;
  className?: string;
  bgColor?: boolean;
  bgColorOnHover?: boolean;
  border?: boolean;
  borderOnHover?: boolean;
  transitionDelay?: number | string;
  onClick: () => void;
}

export const ButtonIcon: React.FC<ButtonIconProps> = ({
  id,
  text,
  icon,
  color,
  className,
  bgColor,
  bgColorOnHover,
  border,
  borderOnHover,
  transitionDelay = 0.6,
  onClick,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.button
      layoutId={`button-${text}-${id}`}
      className={cn('px-4 py-2 text-sm rounded-full font-bold mt-4 md:mt-0 flex items-center space-x-2 bg-primary', className)}
      style={{
        backgroundColor: bgColor ? color : isHovered && bgColorOnHover ? color : '#fff',
        color: isHovered && bgColorOnHover ? '#ffffff' : '#000000',
        boxShadow: border || (borderOnHover && isHovered) ? `0 0 0 1px ${color}` : 'none',
        transition: `box-shadow ${transitionDelay}s, background-color ${transitionDelay}s`,
      }}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center space-x-2">
        {icon && <span>{icon}</span>}
        <span>{text}</span>
      </div>
    </motion.button>
  );
};
