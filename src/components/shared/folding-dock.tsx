import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { IconPlus, IconTrash } from '@tabler/icons-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/utils';

export const FoldingDock = ({ items, className }: { items: { title: string; icon: React.ReactNode; href?: string }[]; className?: string }) => {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [icon, setIcon] = useState<React.ReactNode>(<IconPlus />);
  const [selected, setSelected] = useState('');
  const [isBelowMiddle, setIsBelowMiddle] = useState(false);

  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const handlePosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const screenHeight = window.innerHeight;
      setIsBelowMiddle(rect.top + rect.height / 2 > screenHeight / 2);
    }
  };
  useEffect(() => {
    handlePosition();
    window.addEventListener('resize', handlePosition);
    window.addEventListener('scroll', handlePosition);
    return () => {
      window.removeEventListener('resize', handlePosition);
      window.removeEventListener('scroll', handlePosition);
    };
  }, []);

  useEffect(() => {
    if (open) {
      handlePosition();
    }
  }, [open]);

  const displayedItems = isBelowMiddle ? items : [...items].reverse();

  return (
    <div className={cn('relative z-10', className)}>
      <AnimatePresence>
        {open && (
          <motion.div
            layoutId="nav"
            className={cn(
              'absolute inset-x-0 flex flex-col gap-2 z-20',
              isBelowMiddle ? 'bottom-full pb-2' : 'top-full pt-2',
              !selected && !isBelowMiddle ? '-mt-[30px]' : '-mt-0',
            )}
          >
            {!isBelowMiddle && selected && (
              <motion.div
                initial={{ opacity: 0, y: isBelowMiddle ? -10 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  y: isBelowMiddle ? -10 : 10,
                  transition: { delay: (items.length - 1) * 0.05 },
                }}
                transition={{ delay: 0.05 }}
                className={cn(
                  'h-10 w-10 rounded-full bg-gray-50 dark:bg-neutral-700 flex items-center justify-center z-20 cursor-pointer',
                  isBelowMiddle ? 'mt-2' : '',
                )}
                onClick={() => {
                  setIcon(<IconPlus />);
                  setSelected('');
                  setOpen(false);
                }}
              >
                {<IconTrash />}
              </motion.div>
            )}
            {displayedItems.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: !isBelowMiddle ? -10 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  y: isBelowMiddle ? -10 : 10,
                  transition: { delay: (isBelowMiddle ? idx : items.length - 1 - idx) * 0.05 },
                }}
                transition={{ delay: (!isBelowMiddle ? idx : items.length - 1 - idx) * 0.05 }}
                className="relative group hover:scale-125"
                onMouseEnter={() => setHovered(item.title)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => {
                  setIcon(item.icon);
                  setSelected(item.title);
                  setOpen(false);
                }}
              >
                <Link
                  to={item.href || '#'}
                  onClick={(e) => {
                    if (!item.href) {
                      e.preventDefault();
                    }
                  }}
                  className="h-10 w-10 rounded-full bg-gray-50 dark:bg-neutral-700 flex items-center justify-center hover:scale-125 transition-transform duration-200 ease-in-out"
                >
                  {item.icon}
                </Link>
                <AnimatePresence>
                  {hovered === item.title && (
                    <motion.div
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="px-2 -mt-[10px] py-0.5 whitespace-pre rounded-md bg-gray-100 border dark:bg-neutral-700 dark:border-neutral-900 dark:text-white border-gray-200 text-neutral-700 absolute left-full ml-2 top-1/2 -translate-y-1/2 w-fit text-xs"
                    >
                      {item.title}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
            {isBelowMiddle && selected && (
              <motion.div
                initial={{ opacity: 0, y: isBelowMiddle ? -10 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  y: isBelowMiddle ? -10 : 10,
                  transition: { delay: (items.length - 1) * 0.05 },
                }}
                transition={{ delay: 0.05 }}
                className={cn(
                  'h-10 w-10 rounded-full bg-gray-50 dark:bg-neutral-700 flex items-center justify-center z-20 cursor-pointer',
                  isBelowMiddle ? '' : 'mb-2',
                )}
                onClick={() => {
                  setIcon(<IconPlus />);
                  setSelected('');
                  setOpen(false);
                }}
              >
                {<IconTrash />}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="w-10 flex flex-col items-center justify-center">
        <button
          ref={buttonRef}
          onClick={() => setOpen(!open)}
          className={cn('h-10 w-10 rounded-full bg-gray-50 dark:bg-neutral-700 flex items-center justify-center z-20', !selected && 'mb-[30px]')}
        >
          {icon}
        </button>
        {selected && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="px-2 py-0.5 whitespace-pre rounded-md bg-gray-100 border dark:bg-neutral-800 dark:border-neutral-900 dark:text-white border-gray-200 text-neutral-700 mt-2 w-fit text-xs text-center overflow-visible"
          >
            {selected}
          </motion.div>
        )}
      </div>
    </div>
  );
};
