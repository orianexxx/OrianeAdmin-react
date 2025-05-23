import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { cn, genHash } from '@/utils';

type Tab = { id: string; label?: string; icon?: React.ReactNode };

interface TabsProps {
  tabs: Tab[];
  onSelect: (tabId: string) => void;
  initTab?: string;
  iTab?: number;
  color?: string;
  className?: string;
  buttonClassName?: string;
  bubbleClassName?: string;
  animationVelocity?: number;
  hideText?: boolean;
  uniqueId?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  onSelect,
  initTab,
  iTab = 0,
  color,
  className,
  buttonClassName,
  bubbleClassName,
  animationVelocity = 0.02,
  hideText = false,
  uniqueId,
}) => {
  const [selectedTab, setSelectedTab] = useState<string>(initTab || tabs[iTab]?.id || genHash(8));

  const handleTabClick = (tabId: string) => {
    if (selectedTab !== tabId) {
      setSelectedTab(tabId);
      onSelect(tabId);
    }
  };

  const tabVariants = {
    hidden: { opacity: 0, x: -50 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: i * animationVelocity,
        type: 'spring',
        stiffness: 500,
        damping: 30,
      },
    }),
  };

  return (
    <div className={cn('relative flex flex-wrap sm:justify-start justify-center sm:space-x-4 space-x-2', className)}>
      {tabs.map((tab, i) => {
        const isSelected = selectedTab === tab.id;
        const tabLabel = tab.label;
        const tabIcon = tab.icon;
        return (
          <motion.button
            key={tab.id}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={tabVariants}
            onClick={() => handleTabClick(tab.id)}
            className={cn(
              'relative px-2 sm:px-4 py-2 font-medium transition-colors duration-300 ease-in-out z-10 flex items-center space-x-2 my-1',
              isSelected ? '!text-white' : 'text-gray-400',
              tabLabel && !hideText && 'min-w-24',
              buttonClassName,
            )}
            style={{ position: 'relative', zIndex: 1 }}
          >
            {tabIcon && <span>{tabIcon}</span>}
            {tabLabel && !hideText && <span className="w-full text-center">{tabLabel}</span>}
            {isSelected && (
              <motion.div
                key={`${tab.id}-${uniqueId}-bubble`}
                layoutId={`${uniqueId}-bubble`}
                className={cn('absolute inset-0 rounded-full z-[-1] bg-primary w-full !ml-0', bubbleClassName)}
                style={{ padding: '10px 20px', backgroundColor: color }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
};
