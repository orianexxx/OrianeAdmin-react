import { useCallback, useEffect, useState } from 'react';
import ImgPlaceholder from '@/assets/img/img-placeholder.png';
import useImageCache from '@/hooks/useImageCache';
import { ensureAbsoluteUrl } from '@/utils';

const useImageFetch = (src: string | null, debug = false) => {
  const [localImageUrl, setLocalImageUrl] = useState<string | null>(null);
  const { addToCache, getFromCache } = useImageCache();

  const fetchImage = useCallback(async () => {
    if (!src) {
      if (debug) console.error('Image source is missing.');
      setLocalImageUrl(ImgPlaceholder);
      return;
    }

    const cachedUrl = getFromCache(src);
    if (cachedUrl) {
      setLocalImageUrl(cachedUrl);
      return;
    }

    const absoluteUrl = ensureAbsoluteUrl(src);
    try {
      const response = await fetch(absoluteUrl);
      if (!response.ok) throw Error(response.statusText);
      const blob = await response.blob();
      const localUrl = URL.createObjectURL(blob);
      addToCache(src, localUrl);
      setLocalImageUrl(localUrl);
    } catch (error) {
      if (!localImageUrl) setLocalImageUrl(ImgPlaceholder);
      if (debug) console.error('Failed to fetch image', error);
    }
  }, [src, debug]);

  useEffect(() => {
    fetchImage();
  }, [fetchImage]);

  return { localImageUrl };
};

export default useImageFetch;
