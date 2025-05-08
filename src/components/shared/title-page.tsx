import React from 'react';

export const TitlePage: React.FC<{ text: string }> = ({ text }) => {
  return <h1 className="text-3xl font-bold text-neutral-800 hover:text-primary dark:text-neutral-200 hover:dark:text-secondary">{text}</h1>;
};
