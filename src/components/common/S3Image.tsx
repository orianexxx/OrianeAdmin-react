import { useState, useEffect } from "react";
import { Img } from "react-image";
import useApi from "@/hooks/useApi";

export const S3Image = ({ id_code, alt }: { 
  id_code: string;
  alt: string; 
}) => {
  const { get } = useApi();
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(false);
    async function fetchUrl() {
      try {
        const url = await get.getImageUrl(id_code);
        if (isMounted) {
          setImageUrl(url);
        }
      } catch (err) {
        console.error("Error fetching image URL:", err);
        if (isMounted) {
          setLoading(false);
          setError(true);
        }
      }
    }
    fetchUrl();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="relative h-full w-full flex items-center justify-center">
      {loading && (
        <div className="absolute">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900" />
        </div>
      )}
      {!error && imageUrl && (
        <Img
          src={imageUrl}
          alt={alt}
          className={`h-full w-full object-cover transition-opacity duration-500 ${
            loading ? "opacity-0" : "opacity-100"
          }`}
          onLoad={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setError(true);
          }}
        />
      )}
    </div>
  );
};
