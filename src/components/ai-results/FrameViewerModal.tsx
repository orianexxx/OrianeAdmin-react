"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Maximize2, Eye, BarChart3 } from "lucide-react";
import { S3Image } from "@/components/common/S3Image";
import useApi from "@/hooks/useApi";
import { FrameResult } from "./types";
// import { modalVariants } from "@/lib/animations";

interface FrameViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  monitoredCode: string;
  watchedCode: string;
  frameResult: FrameResult;
}

export const FrameViewerModal = ({
  isOpen,
  onClose,
  monitoredCode,
  watchedCode,
  frameResult,
}: FrameViewerModalProps) => {
  const { get } = useApi();
  const [monitoredFrameUrl, setMonitoredFrameUrl] = useState<string>("");
  const [watchedFrameUrl, setWatchedFrameUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  const getMonitoredFrameUrl = async (id_code: string) => {
    return get.getFramesImage(id_code, frameResult.monitored_frame);
  };

  const getWatchedFrameUrl = async (id_code: string) => {
    return get.getFramesImage(id_code, frameResult.watched_frame);
  };

  useEffect(() => {
    if (isOpen) {
      loadFrames();
    }
  }, [isOpen]);

  const loadFrames = async () => {
    try {
      setLoading(true);
      const monitoredUrl = await get.getFramesImage(
        monitoredCode,
        frameResult.monitored_frame
      );
      setMonitoredFrameUrl(monitoredUrl);
      const watchedUrl = await get.getFramesImage(
        watchedCode,
        frameResult.watched_frame
      );
      setWatchedFrameUrl(watchedUrl);
    } catch (error) {
      console.error("Error loading frames:", error);
    } finally {
      setLoading(false);
    }
  };

  const getSimilarityColor = (percentage: number): string => {
    if (percentage >= 90) return "bg-emerald-500";
    if (percentage >= 75) return "bg-green-500";
    if (percentage >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-4">
          <motion.div
            initial="hidden"
            animate="visible"
            exit="exit"
            // variants={modalVariants}
          >
            <DialogHeader>
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-violet-500" />
                Frame Comparison
              </DialogTitle>
            </DialogHeader>

            {loading ? (
              <motion.div
                className="flex items-center justify-center h-48"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600" />
              </motion.div>
            ) : (
              <motion.div
                className="space-y-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Monitored Frame */}
                  <motion.div
                    className="space-y-2"
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="flex items-center justify-between">
                      <Badge
                        variant="outline"
                        className="bg-violet-50 text-violet-600 border-violet-200 px-3 py-1"
                      >
                        <Eye className="h-3.5 w-3.5 mr-1.5" />
                        Monitored Frame {frameResult.monitored_frame}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => setFullscreenImage(monitoredFrameUrl)}
                      >
                        <Maximize2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <motion.div
                      className="relative group overflow-hidden rounded-lg border border-gray-200 shadow-md h-[200px]"
                      whileHover={{ scale: 1.02 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 25,
                      }}
                    >
                      <S3Image
                        id_code={monitoredCode}
                        getImageUrl={getMonitoredFrameUrl}
                        alt={`Monitored Frame ${frameResult.monitored_frame}`}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
                    </motion.div>
                  </motion.div>

                  {/* Watched Frame */}
                  <motion.div
                    className="space-y-2"
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <div className="flex items-center justify-between">
                      <Badge
                        variant="outline"
                        className="bg-blue-50 text-blue-600 border-blue-200 px-3 py-1"
                      >
                        <Eye className="h-3.5 w-3.5 mr-1.5" />
                        Watched Frame {frameResult.watched_frame}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => setFullscreenImage(watchedFrameUrl)}
                      >
                        <Maximize2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <motion.div
                      className="relative group overflow-hidden rounded-lg border border-gray-200 shadow-md h-[200px]"
                      whileHover={{ scale: 1.02 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 25,
                      }}
                    >
                      <S3Image
                        id_code={watchedCode}
                        getImageUrl={getWatchedFrameUrl}
                        alt={`Watched Frame ${frameResult.watched_frame}`}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
                    </motion.div>
                  </motion.div>
                </div>

                <motion.div
                  className="flex flex-col items-center justify-center p-3 bg-gray-50 rounded-lg border border-gray-100"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <div className="flex items-center gap-3 mb-1">
                    <div className="text-sm text-gray-500">Similarity</div>
                    <div className="flex items-center gap-1.5">
                      <motion.div
                        className={`h-2.5 w-2.5 rounded-full ${getSimilarityColor(
                          frameResult.similarity * 100
                        )}`}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 10,
                        }}
                      ></motion.div>
                      <motion.span
                        className="font-bold text-lg"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                      >
                        {(frameResult.similarity * 100).toFixed(2)}%
                      </motion.span>
                    </div>
                  </div>
                  <motion.div
                    className="w-full bg-gray-200 rounded-full h-2 mb-1"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                  >
                    <motion.div
                      className={`h-2 rounded-full ${getSimilarityColor(
                        frameResult.similarity * 100
                      )}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${frameResult.similarity * 100}%` }}
                      transition={{
                        delay: 0.7,
                        duration: 0.8,
                        ease: "easeOut",
                      }}
                    ></motion.div>
                  </motion.div>
                  <motion.p
                    className="text-xs text-gray-500 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                  >
                    {frameResult.similarity * 100 >= 90
                      ? "Excellent match. Frames are nearly identical."
                      : frameResult.similarity * 100 >= 75
                      ? "Good match. Most key elements are similar."
                      : frameResult.similarity * 100 >= 60
                      ? "Moderate similarity. Some elements match."
                      : "Low similarity. Significant differences detected."}
                  </motion.p>
                </motion.div>
              </motion.div>
            )}
          </motion.div>
        </DialogContent>
      </Dialog>

      <AnimatePresence>
        {fullscreenImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center"
            onClick={(e) => {
              e.stopPropagation();
              setFullscreenImage(null);
            }}
          >
            <motion.div
              className="relative max-w-[90vw] max-h-[90vh]"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={fullscreenImage}
                alt="Fullscreen view"
                className="max-w-full max-h-[90vh] object-contain"
                onClick={(e) => e.stopPropagation()}
              />
              <Button
                variant="secondary"
                size="sm"
                className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white border-0 transition-colors duration-200"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setFullscreenImage(null);
                }}
              >
                Close
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
