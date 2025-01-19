import { useState, useEffect } from "react";
import * as dotenv from "dotenv";

dotenv.config();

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
      const baseProxyUrl =
        process.env.NODE_ENV === "development"
          ? process.env.VITE_LOCAL_PROXY!
          : process.env.VITE_SERVER_PROXY!;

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
