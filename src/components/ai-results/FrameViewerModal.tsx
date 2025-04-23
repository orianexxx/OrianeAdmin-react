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
      <div className="relative w-full max-w-[360px] mx-auto">
        <div className="relative bg-black rounded-[40px] p-3 border border-[#363841] shadow-xl">
          <div className="relative rounded-[22px] overflow-hidden bg-black">
            <div className="pt-[12px] px-4 pb-3 bg-gradient-to-b from-gray-900 to-black">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center">
                    <Layers className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-white text-sm font-medium">
                    Frame #{frameNumber}
                  </span>
                </div>
                <Badge className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-none shadow-sm">
                  <BarChart2 className="h-3.5 w-3.5 mr-1.5" />
                  {similarity}% Match
                </Badge>
              </div>
            </div>
            <div className="relative pb-[177.77%]">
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl bg-white/80 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
        <DialogHeader className="border-b border-gray-100 pb-4 -mt-4 pt-4">
          <DialogTitle className="flex items-center gap-3 -mt-2">
            <div className="bg-gradient-to-br from-violet-500 to-fuchsia-600 p-2.5 rounded-xl shadow-md">
              <Layers className="h-5 w-5 text-white" />
            </div>
            <div className="flex items-center justify-between w-full">
              <h2 className="text-2xl font-semibold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 bg-clip-text text-transparent">
                Frame Comparison
              </h2>
            </div>
          </DialogTitle>
        </DialogHeader>
        <div className="">
          <div className="flex items-center justify-center">
            <Badge
              variant="outline"
              className="bg-violet-50 text-violet-600 border-violet-200 px-3 py-1.5"
            >
            <BarChart2 className="h-3.5 w-3.5 mr-1.5" />
              Match {currentFrameIndex + 1} of {totalVideos}
            </Badge>
          </div>
          <AnimatePresence custom={direction} initial={false} mode="wait">
            {currentFrame && (
              <motion.div
                key={pageIndex}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ 
                  duration: 0.4, 
                  ease: "easeInOut"
                }}
                className="grid grid-cols-2 gap-8"
              >
                <div>
                  <h3 className="text-center text-sm font-medium text-gray-500 mb-2">
                    <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-none">
                      Monitored Frame
                    </Badge>
                  </h3>
                  {renderFrame(currentFrame, "monitored")}
                </div>
                <div>
                  <h3 className="text-center text-sm font-medium text-gray-500 mb-2">
                    <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-none">
                      Watched Frame
                    </Badge>
                  </h3>
                  {renderFrame(currentFrame, "watched")}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
          <Button
            onClick={handlePreviousFrame}
            disabled={currentFrameIndex === 0 && currentGroupIndex === 0}
            variant="outline"
            className="flex items-center border-none bg-primary text-gray-100 hover:bg-white hover:text-primary shadow-sm disabled:opacity-50 transition-all duration-300"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <div className="flex items-center gap-2">
            <Badge className="bg-gray-100 text-gray-700 border-none px-2.5 py-1.5">
              {currentFrameIndex + 1} of {totalVideos} matches
            </Badge>
          </div>
          <Button
            onClick={handleNextFrame}
            disabled={
              currentFrameIndex === currentFrameGroup.length - 1 &&
              currentGroupIndex === totalGroups - 1
            }
            variant="outline"
            className="flex items-center border-none bg-primary text-white hover:bg-gray-100 hover:text-primary shadow-sm disabled:opacity-50 transition-all duration-300"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FrameViewerModal;
