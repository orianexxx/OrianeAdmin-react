import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import useApi from "@/hooks/useApi";

interface FrameViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  code: string;
  totalFrames: number;
}

export const FrameViewerModal = ({
  isOpen,
  onClose,
  code,
  totalFrames,
}: FrameViewerModalProps) => {
  const { get } = useApi();
  const [currentFrame, setCurrentFrame] = useState(1);
  const [frameUrl, setFrameUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadFrame(currentFrame);
    }
  }, [isOpen, currentFrame]);

  const loadFrame = async (frameNumber: number) => {
    try {
      setLoading(true);
      const url = await get.getFramesImage(code, frameNumber);
      setFrameUrl(url);
    } catch (error) {
      console.error("Error loading frame:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevious = () => {
    if (currentFrame > 1) {
      setCurrentFrame(currentFrame - 1);
    }
  };

  const handleNext = () => {
    if (currentFrame < totalFrames) {
      setCurrentFrame(currentFrame + 1);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Frame Viewer</DialogTitle>
        </DialogHeader>
        <div className="relative">
          {loading ? (
            <div className="flex items-center justify-center h-96">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
            </div>
          ) : (
            <img
              src={frameUrl}
              alt={`Frame ${currentFrame}`}
              className="w-full h-auto rounded-lg"
            />
          )}
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePrevious}
              disabled={currentFrame <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-white bg-black/50 px-4 py-2 rounded-lg">
              Frame {currentFrame} of {totalFrames}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={handleNext}
              disabled={currentFrame >= totalFrames}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
