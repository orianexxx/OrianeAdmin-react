import { useState, useEffect } from "react";
import { 
  ChevronLeft,
  ChevronRight,
  Layers,
  BarChart2
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import useApi from "@/hooks/useApi";
import type { FrameResult } from "./types";


interface FrameViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  allVideos: FrameResult[][] | null;
  monitoredCode: string;
  watchedCode: string;
}

export const FrameViewerModal = ({
  isOpen,
  onClose,
  allVideos,
  monitoredCode,
  watchedCode,
}: FrameViewerModalProps) => {
  const api = useApi();
  const [currentGroupIndex, setCurrentGroupIndex] = useState(0);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [monitoredFrameUrl, setMonitoredFrameUrl] = useState<string>("");
  const [watchedFrameUrl, setWatchedFrameUrl] = useState<string>("");
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [pageIndex, setPageIndex] = useState(0);

  const currentFrameGroup = allVideos?.[currentGroupIndex] || [];
  const currentFrame = currentFrameGroup[currentFrameIndex];
  const totalVideos = currentFrameGroup.length || 0;
  const totalGroups = allVideos?.length || 0;

  useEffect(() => {
    const loadFrameUrls = async () => {
      if (currentFrame) {
        const monitoredUrl = await api.get.getVideosImage(
          monitoredCode,
          currentFrame.monitored_frame
        );
        const watchedUrl = await api.get.getVideosImage(
          watchedCode,
          currentFrame.watched_frame
        );
        setMonitoredFrameUrl(monitoredUrl);
        setWatchedFrameUrl(watchedUrl);
      }
    };
    loadFrameUrls();
  }, [currentFrame, monitoredCode, watchedCode]);

  const handlePreviousFrame = () => {
    setDirection("prev");
    setPageIndex(prev => prev - 1);
    if (currentFrameIndex > 0) {
      setCurrentFrameIndex(currentFrameIndex - 1);
    } else if (currentGroupIndex > 0) {
      setCurrentGroupIndex(currentGroupIndex - 1);
      setCurrentFrameIndex(
        (allVideos?.[currentGroupIndex - 1]?.length || 1) - 1
      );
    }
  };

  const handleNextFrame = () => {
    setDirection("next");
    setPageIndex(prev => prev + 1);
    if (currentFrameIndex < currentFrameGroup.length - 1) {
      setCurrentFrameIndex(currentFrameIndex + 1);
    } else if (currentGroupIndex < totalGroups - 1) {
      setCurrentGroupIndex(currentGroupIndex + 1);
      setCurrentFrameIndex(0);
    }
  };

  const renderFrame = (frame: FrameResult, type: "monitored" | "watched") => {
    const frameNumber =
      type === "monitored" ? frame.monitored_frame : frame.watched_frame;
    const similarity = (Number(frame.similarity) * 100).toFixed(2);
    const imageUrl = type === "monitored" ? monitoredFrameUrl : watchedFrameUrl;

    return (
      <div className="relative w-full mx-auto max-w-[200px] xs:max-w-[220px] sm:max-w-[240px] md:max-w-[260px] lg:max-w-[280px]">
        <div className="relative bg-black rounded-[24px] xs:rounded-[28px] sm:rounded-[32px] p-1.5 sm:p-2 border border-[#363841] shadow-xl">
          <div className="relative rounded-[18px] xs:rounded-[22px] sm:rounded-[24px] overflow-hidden bg-black">
            <div className="pt-[6px] sm:pt-[8px] px-1.5 sm:px-2.5 pb-1.5 sm:pb-2 bg-gradient-to-b from-gray-900 to-black">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center">
                    <Layers className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-white" />
                  </div>
                  <span className="text-white text-[10px] xs:text-xs font-medium">
                    Frame {frameNumber}
                  </span>
                </div>
                <Badge className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-none shadow-sm text-[10px] xs:text-xs py-0.5 px-1.5">
                  <BarChart2 className="h-2.5 w-2.5 mr-1 hidden xs:inline-block" />
                  {similarity}%
                </Badge>
              </div>
            </div>
            <div className="relative pb-[177.77%] h-0 max-h-[40vh]">
              <div className="absolute inset-0">
                <div className="w-full h-full overflow-hidden">
                  <img
                    src={imageUrl}
                    alt={`${type} Frame ${frameNumber}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const variants = {
    enter: (direction: "next" | "prev") => ({
      x: direction === "next" ? 800 : -800,
    }),
    center: {
      x: 0,
    },
    exit: (direction: "next" | "prev") => ({
      x: direction === "next" ? -800 : 800,
    }),
  };

  const mobileVariants = {
    enter: (direction: "next" | "prev") => ({
      x: direction === "next" ? 400 : -400,
    }),
    center: {
      x: 0,
    },
    exit: (direction: "next" | "prev") => ({
      x: direction === "next" ? -400 : 400,
    }),
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl w-[95vw] h-[calc(100vh-2rem)] py-4 bg-white/80 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden overflow-y-auto flex flex-col justify-between">
        <DialogHeader className="border-b border-gray-100 py-4">
          <DialogTitle className="flex items-center gap-2 sm:gap-3 -mt-2">
            <div className="bg-gradient-to-br from-violet-500 to-fuchsia-600 p-2 sm:p-2.5 rounded-xl shadow-md">
              <Layers className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
            </div>
            <div className="flex items-center justify-between w-full">
              <h2 className="text-xl sm:text-2xl font-semibold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 bg-clip-text text-transparent">
                Frame Comparison
              </h2>
            </div>
          </DialogTitle>
        </DialogHeader>
        <AnimatePresence custom={direction} initial={false} mode="wait">
          {currentFrame && (
            <motion.div
              key={pageIndex}
              custom={direction}
              variants={window.innerWidth > 768 ? variants : mobileVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ 
                duration: 0.4, 
                ease: "easeInOut"
              }}
              className="grid grid-cols-1 md:grid-cols-2"
            >
              <div className="flex flex-col items-center justify-center">
                {renderFrame(currentFrame, "monitored")}
                <h3 className="text-center text-xs sm:text-sm font-medium text-gray-500 mt-1 sm:mt-2">
                  <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-none text-xs sm:text-sm">
                    Monitored Frame
                  </Badge>
                </h3>
              </div>
              <div className="flex flex-col items-center justify-center">
                {renderFrame(currentFrame, "watched")}
                <h3 className="text-center text-xs sm:text-sm font-medium text-gray-500 mt-1 sm:mt-2">
                  <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-none text-xs sm:text-sm">
                    Watched Frame
                  </Badge>
                </h3>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex flex-col h-16 sm:flex-row justify-between items-center mt-2 sm:mt-4 pt-2 sm:pt-4 border-t border-gray-100 gap-2 sm:gap-3">
          <Button
            onClick={handlePreviousFrame}
            disabled={currentFrameIndex === 0 && currentGroupIndex === 0}
            variant="outline"
            className="flex items-center border-none bg-primary text-gray-100 hover:bg-white hover:text-primary shadow-sm disabled:opacity-50 transition-all duration-300 w-full sm:w-auto text-xs sm:text-sm"
          >
            <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
            Previous
          </Button>
          <div className="flex items-center justify-center">
            <Badge
              variant="outline"
              className="bg-violet-50 text-violet-600 border-violet-200 px-3 py-1.5"
            >
            <BarChart2 className="h-3.5 w-3.5 mr-1.5" />
              Match {currentFrameIndex + 1} of {totalVideos}
            </Badge>
          </div>
          <Button
            onClick={handleNextFrame}
            disabled={
              currentFrameIndex === currentFrameGroup.length - 1 &&
              currentGroupIndex === totalGroups - 1
            }
            variant="outline"
            className="flex items-center border-none bg-primary text-white hover:bg-gray-100 hover:text-primary shadow-sm disabled:opacity-50 transition-all duration-300 w-full sm:w-auto text-xs sm:text-sm"
          >
            Next
            <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FrameViewerModal;
