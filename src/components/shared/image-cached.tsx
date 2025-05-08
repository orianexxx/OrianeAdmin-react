import React, { memo } from 'react';
import useImageFetch from '@/hooks/useImageFetch';

interface CachedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
}

export const CachedImage = memo(({ src, alt, className, ...props }: CachedImageProps) => {
  const { localImageUrl } = useImageFetch(src);

  return <img src={localImageUrl || undefined} alt={alt} className={className} {...props} />;
});

CachedImage.displayName = 'CachedImage';
