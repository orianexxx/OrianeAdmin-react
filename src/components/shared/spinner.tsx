/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import animationData from '@/assets/lottie/spinner.json';
import { cn, hexToRgb } from '@/utils';
import { LottieAnimation } from './lottie-animation';

interface SpinnerProps {
  className?: string;
  color?: string;
  width?: string;
  height?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ className, color = '#F29278', width = '100%', height = 'auto' }) => {
  const [modifiedAnimationData, setModifiedAnimationData] = useState(animationData);

  useEffect(() => {
    const updateLottieColor = (data: any, newColor: string) => {
      const rgbColor = hexToRgb(newColor);
      const updatedData = { ...data };
      updatedData.layers = updatedData.layers.map((layer: any) => {
        if (layer.shapes) {
          layer.shapes = layer.shapes.map((shape: any) => {
            if (shape.it) {
              shape.it = shape.it.map((item: any) => {
                if (item.c) {
                  item.c.k = rgbColor;
                }
                return item;
              });
            }
            return shape;
          });
        }
        return layer;
      });
      return updatedData;
    };
    const updatedData = updateLottieColor(animationData, color);
    setModifiedAnimationData(updatedData);
  }, [color]);

  return (
    <div className={cn('w-full h-full flex justify-center items-center', className)}>
      <LottieAnimation data={modifiedAnimationData} width={width} height={height} />
    </div>
  );
};
