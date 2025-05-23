import React, { useState, useEffect } from 'react';
import { Spinner } from '@/components/shared/spinner';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  placeholderSrc?: string;
  className?: string;
  loader?: React.ReactNode;
  isLoading?: boolean;
  lazyLoad?: boolean;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  width = 200,
  height = 200,
  placeholderSrc = '',
  className = '',
  loader = <Spinner />,
  isLoading = false,
  lazyLoad = true,
}) => {
  const [isLoaded, setIsLoaded] = useState(!isLoading);
  const [imageSrc, setImageSrc] = useState(placeholderSrc || src);

  useEffect(() => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      setIsLoaded(true);
      setImageSrc(src);
    };
  }, [src]);

  return (
    <div className={`relative ${className}`} style={{ width, height, overflow: 'hidden' }}>
      {!isLoaded && loader}
      {lazyLoad ? (
        <img
          src={imageSrc}
          alt={alt}
          width={width}
          height={height}
          className={`object-cover transition-opacity duration-500 ease-in-out ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
          loading="lazy"
        />
      ) : (
        <img
          src={imageSrc}
          alt={alt}
          width={width}
          height={height}
          className={`object-cover transition-opacity duration-500 ease-in-out ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
};
