import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import useApi from "@/hooks/useApi";
import { useEffect, useState } from "react";

interface ContentActionsProps {
  activeTab: "monitored" | "watched";
  isRefreshing: boolean;
  updateProgress: string;
  handleContentUpdate: () => void;
  onModalOpen: () => void;
}

export const ContentActions = ({
  activeTab,
  isRefreshing,
  updateProgress,
  handleContentUpdate,
  onModalOpen,
}: ContentActionsProps) => {
  const { get } = useApi();
  const { lastAcquisitionTimestamp } = get;
  const [lastAcquisitionDate, setLastAcquisitionDate] = useState<Date | null>(
    null
  );

  // Fetch the last acquisition timestamp
  useEffect(() => {
    const fetchLastTimestamp = async () => {
      try {
        const timestamp = await lastAcquisitionTimestamp();
        if (timestamp) {
          setLastAcquisitionDate(new Date(timestamp));
        }
      } catch (error) {
        console.error("Failed to fetch last acquisition timestamp:", error);
      }
    };

    fetchLastTimestamp();
  }, [lastAcquisitionTimestamp]);

  // Check if the last acquisition was today
  const isLastAcquisitionToday = () => {
    if (!lastAcquisitionDate) return false;

    const today = new Date();

    return (
      lastAcquisitionDate.getDate() === today.getDate() &&
      lastAcquisitionDate.getMonth() === today.getMonth() &&
      lastAcquisitionDate.getFullYear() === today.getFullYear()
    );
  };

  // IMPORTANT: We only consider progress values if the acquisition is from today
  // This prevents old progress values from affecting the button state
  const progressValue = isLastAcquisitionToday()
    ? parseFloat(updateProgress)
    : 0;

  // Button states
  const isActivelyRefreshing = isRefreshing;
  const isTodayAndComplete = isLastAcquisitionToday() && progressValue >= 100;
  const isTodayAndProcessing =
    isLastAcquisitionToday() && progressValue > 0 && progressValue < 100;

  // Determine button state and text
  let buttonState: "ready" | "processing" | "completed" = "ready";
  if (isActivelyRefreshing || isTodayAndProcessing) {
    buttonState = "processing";
  } else if (isTodayAndComplete) {
    buttonState = "completed";
  }

  return (
    <div className="flex items-center gap-4">
      {activeTab === "monitored" && (
        <Button
          className="bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] hover:from-[#9946c7] 
            hover:via-[#fd3434] hover:to-[#fcbc5c] text-white shadow-md hover:shadow-lg transition-all
            duration-200"
          onClick={onModalOpen}
        >
          Add Content
        </Button>
      )}
      {activeTab === "watched" && (
        <div className="flex items-center gap-3">
          <Button
            onClick={handleContentUpdate}
            disabled={
              //buttonState !== "ready"
              false
            }
            className={`${
              buttonState === "processing"
                ? "bg-yellow-500 text-white"
                : buttonState === "completed"
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-blue-500 hover:bg-blue-600 text-white"
            }`}
          >
            {buttonState === "processing"
              ? "Processing..."
              : buttonState === "completed"
              ? "Already Acquired Today"
              : "Launch Acquisition"}
          </Button>
        </div>
      )}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleContentUpdate}
              disabled={
                //isRefreshing
                false
              }
              className={`${isRefreshing ? "animate-spin" : ""}`}
            >
              <RefreshCw className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isRefreshing
              ? `Update in progress: ${updateProgress}`
              : "Update content"}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};
