import { useState, useEffect } from "react";

interface ImageWithProxyProps {
  imageUrl: string;
  altText?: string;
  className?: string;
}

const baseProxyUrl = import.meta.env.VITE_PROXY_URL || 'Add VITE_PROXY_URL .env';

const ImageWithProxy: React.FC<ImageWithProxyProps> = ({
  imageUrl,
  altText = "Image",
  className = "",
}) => {
  const [proxyUrl, setProxyUrl] = useState<string | null>(null);

  useEffect(() => {
    if (imageUrl) {
      if (!imageUrl.startsWith(baseProxyUrl)) {
        setProxyUrl(`${baseProxyUrl}?url=${encodeURIComponent(imageUrl)}`);
      } else {
        setProxyUrl(imageUrl);
      }
    }
  }, [imageUrl]);

  if (!proxyUrl) {
    return null;
  }

  return <img src={proxyUrl} alt={altText} className={className} />;
};

export default ImageWithProxy;
