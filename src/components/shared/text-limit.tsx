import React from 'react';

interface TextLimitProps {
  text: string;
  limit: number;
  className?: string;
}

export const TextLimit: React.FC<TextLimitProps> = ({ text, limit, className }) => {
  const truncateText = (str: string, maxLength: number) => {
    if (str.length <= maxLength) return str;

    const trimmedText = str.slice(0, maxLength);
    const lastSpaceIndex = trimmedText.lastIndexOf(' ');

    return lastSpaceIndex !== -1 ? trimmedText.slice(0, lastSpaceIndex) + '...' : trimmedText + '...';
  };

  return <span className={className}>{truncateText(text, limit)}</span>;
};
