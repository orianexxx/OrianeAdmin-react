import { useState, useEffect } from "react";

interface ImageWithProxyProps {
  imageUrl: string;
  altText?: string;
  className?: string;
}

const ImageWithProxy: React.FC<ImageWithProxyProps> = ({
  imageUrl,
  altText = "Image",
  className = "",
}) => {
  const [proxyUrl, setProxyUrl] = useState<string | null>(null);

  useEffect(() => {
    if (imageUrl) {
      if (!imageUrl.startsWith("http://localhost:3001/proxy")) {
        setProxyUrl(
          `http://localhost:3001/proxy?url=${encodeURIComponent(imageUrl)}`
        );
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
