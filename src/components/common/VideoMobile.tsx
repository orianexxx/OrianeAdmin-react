import { useCallback } from "react";
import { motion } from "framer-motion";
import { Eye } from "lucide-react";
import { S3Image } from "@/components/common/S3Image";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import useApi from "@/hooks/useApi";

interface VideoMobileProps {
  code: string;
  caption: string | null;
  className?: string;
  playButton?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
} 

export const VideoMobile = ({ code, caption, size = "sm", className, playButton = false }: VideoMobileProps) => {
  const { get } = useApi();

  const getImageUrl = useCallback(async (id_code: string) => {
    return get.getImageUrl(id_code);
  }, []);
  
  // Map size prop to appropriate width values
  const widthMap = {
    sm: "w-16", // 64px
    md: "w-24", // 96px
    lg: "w-36", // 144px
    xl: "w-48", // 192px
  };
  
  return (
    <div className={`relative ${className}`}>
      <motion.div
        className={`flex flex-col items-center justify-center space-y-4 mx-auto ${widthMap[size]}`}
        whileHover={{ scale: 1.1 }}
        transition={{ type: "spring", stiffness: 400, damping: 10 }}
      >
        <div
          className={`cursor-pointer relative ${widthMap[size]} aspect-[9/16] rounded-lg overflow-hidden items-center justify-center bg-gray-50 border-gray-600 border-2`}
          onClick={() =>
            window.open(
              `https://www.instagram.com/reel/${code}`,
              "_blank"
            )
          }
        >
          <S3Image
            id_code={code}
            getImageUrl={getImageUrl}
            alt={code}
          />
          <div className="absolute top-[-5px] left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-full w-2 h-2 z-10"></div>
          {playButton && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white rounded-full p-1">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-gray-700"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          )}
          {caption && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="absolute bottom-1 right-1 bg-black/50 rounded-full p-1 cursor-pointer hover:bg-black/70 transition-colors">
                    <Eye className="h-3 w-3 text-white" />
                  </div>
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  className="max-w-[250px] bg-gray-800 text-white p-3"
                >
                  <p className="text-sm">
                    {caption || "No caption available"}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      </motion.div>
    </div>
  );
};