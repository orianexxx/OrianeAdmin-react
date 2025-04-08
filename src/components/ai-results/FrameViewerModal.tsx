"use client";

import { useState, useEffect, useCallback } from "react";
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

  const getMonitoredFrameUrl = useCallback(
    async (id_code: string) => {
      return get.getFramesImage(id_code, frameResult.monitored_frame);
    },
    [frameResult.monitored_frame]
  );

  const getWatchedFrameUrl = useCallback(
    async (id_code: string) => {
      return get.getFramesImage(id_code, frameResult.watched_frame);
    },
    [frameResult.watched_frame]
  );

  useEffect(() => {
    if (isOpen) {
      loadFrames();
    }
  }, [isOpen]);

  const loadFrames = async () => {
    try {
      setLoading(true);

      // Load monitored frame
      const monitoredUrl = await get.getFramesImage(
        monitoredCode,
        frameResult.monitored_frame
      );
      setMonitoredFrameUrl(monitoredUrl);

      // Load watched frame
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
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-violet-500" />
              Frame Comparison
            </DialogTitle>
          </DialogHeader>

          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600" />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Monitored Frame */}
                <div className="space-y-2">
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
                  <div className="relative group overflow-hidden rounded-lg border border-gray-200 shadow-md h-[200px]">
                    <S3Image
                      id_code={monitoredCode}
                      getImageUrl={getMonitoredFrameUrl}
                      alt={`Monitored Frame ${frameResult.monitored_frame}`}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
                  </div>
                </div>

                {/* Watched Frame */}
                <div className="space-y-2">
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
                  <div className="relative group overflow-hidden rounded-lg border border-gray-200 shadow-md h-[200px]">
                    <S3Image
                      id_code={watchedCode}
                      getImageUrl={getWatchedFrameUrl}
                      alt={`Watched Frame ${frameResult.watched_frame}`}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex items-center gap-3 mb-1">
                  <div className="text-sm text-gray-500">Similarity</div>
                  <div className="flex items-center gap-1.5">
                    <div
                      className={`h-2.5 w-2.5 rounded-full ${getSimilarityColor(
                        frameResult.similarity * 100
                      )}`}
                    ></div>
                    <span className="font-bold text-lg">
                      {(frameResult.similarity * 100).toFixed(2)}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                  <div
                    className={`h-2 rounded-full ${getSimilarityColor(
                      frameResult.similarity * 100
                    )}`}
                    style={{ width: `${frameResult.similarity * 100}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 text-center">
                  {frameResult.similarity * 100 >= 90
                    ? "Excellent match. Frames are nearly identical."
                    : frameResult.similarity * 100 >= 75
                    ? "Good match. Most key elements are similar."
                    : frameResult.similarity * 100 >= 60
                    ? "Moderate similarity. Some elements match."
                    : "Low similarity. Significant differences detected."}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Fullscreen Image Modal */}
      {fullscreenImage && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center"
          onClick={(e) => {
            e.stopPropagation();
            setFullscreenImage(null);
          }}
        >
          <div
            className="relative max-w-[90vw] max-h-[90vh]"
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
          </div>
        </div>
      )}
    </>
  );
};
