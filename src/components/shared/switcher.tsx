import React from 'react';
import * as SwitchPrimitives from '@radix-ui/react-switch';
import { cn } from '@/utils';

interface SwitcherProps extends React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  thumbClassName?: string;
}

export const Switcher = React.forwardRef<React.ElementRef<typeof SwitchPrimitives.Root>, SwitcherProps>(
  ({ className, thumbClassName, checked, onCheckedChange, ...props }, ref) => (
    <SwitchPrimitives.Root
      className={cn(
        'peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2',
        'border-white/30 dark:border-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2',
        'focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-secondary',
        'dark:data-[state=checked]:bg-primary dark:data-[state=checked]:border-white/50',
        'data-[state=unchecked]:bg-input data-[state=checked]:border-white/50',
        className,
      )}
      checked={checked}
      onCheckedChange={onCheckedChange}
      {...props}
      ref={ref}
    >
      <SwitchPrimitives.Thumb
        className={cn(
          'pointer-events-none block h-5 w-5 rounded-full bg-primary dark:bg-secondary shadow-lg ring-0',
          'data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0 transition-transform',
          thumbClassName,
        )}
      />
    </SwitchPrimitives.Root>
  ),
);
