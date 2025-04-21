import { useState, useEffect, useCallback } from "react";

export const S3Image = ({
  id_code,
  getImageUrl,
  alt,
}: {
  id_code: string;
  getImageUrl: (id_code: string) => Promise<string>;
  alt: string;
}) => {
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const fetchUrl = async () => {
      try {
        setLoading(true);
        setError(false);
        const url = await getImageUrl(id_code);
        if (isMounted) {
          setImageUrl(url);
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        console.error("Error fetching image URL:", err);
        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchUrl();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  const handleImageLoad = useCallback(() => {
    setLoading(false);
  }, []);

  const handleImageError = useCallback(() => {
    setLoading(false);
    setError(true);
  }, []);

  return (
    <div className="relative h-full w-full flex items-center justify-center">
      <div 
        className={`absolute w-full h-full flex items-center justify-center bg-black transition-opacity duration-500 z-10 ${
          loading ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white" />
      </div>
      {!error && imageUrl && (
        <img
          src={imageUrl}
          alt={alt}
          className={`h-full w-full object-cover transition-opacity duration-500 ${
            loading ? "opacity-0" : "opacity-100"
          }`}
          onLoad={handleImageLoad}
          onError={handleImageError}
        />
      )}
    </div>
  );
};
