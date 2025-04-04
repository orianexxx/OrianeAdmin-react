import { Button } from "@/components/ui/button";
import { RefreshCw, Power, Plus } from "lucide-react";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface ContentHeaderProps {
  type: "monitored" | "watched";
  isRefreshing: boolean;
  updateProgress: string;
  refreshProgress: string;
  onRefresh: () => void;
  onUpdate: () => void;
  onAddContent: () => void;
  isAcquisitionRunning?: boolean;
}

// Add custom animations
const animationStyles = {
  __html: `
    @keyframes shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
    
    @keyframes glow {
      0% { box-shadow: 0 0 5px rgba(59, 130, 246, 0.5); }
      50% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.8); }
      100% { box-shadow: 0 0 5px rgba(59, 130, 246, 0.5); }
    }
    
    @keyframes pulse-fast {
      0% { opacity: 0.2; }
      50% { opacity: 0.5; }
      100% { opacity: 0.2; }
    }
    
    @keyframes spin-slow {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    
    .animate-shimmer {
      animation: shimmer 2s infinite;
    }
    
    .animate-glow {
      animation: glow 2s infinite;
    }
    
    .animate-pulse-fast {
      animation: pulse-fast 1s infinite;
    }
    
    .animate-spin-slow {
      animation: spin-slow 2s linear infinite;
    }
  `,
};

export function ContentHeader({
  type,
  isRefreshing,
  updateProgress,
  refreshProgress,
  onRefresh,
  onUpdate,
  onAddContent,
  isAcquisitionRunning = false,
}: ContentHeaderProps) {
  const acquisitionProgress = parseFloat(updateProgress);

  const acquisitionStatus = isAcquisitionRunning
    ? "ongoing"
    : acquisitionProgress >= 100
    ? "completed"
    : "ready";

  return (
    <div className="flex justify-between items-center mb-6">
      <style dangerouslySetInnerHTML={animationStyles} />
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold">Content List</h1>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={onRefresh}
                disabled={isRefreshing}
                className={`${
                  isRefreshing ? "animate-spin" : ""
                } border-gray-300`}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isRefreshing
                ? `Refreshing... ${refreshProgress}`
                : "Refresh content"}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <div className="flex items-center gap-4">
        {type === "watched" && (
          <div className="flex items-center gap-3">
            <div className="relative">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={`
                      relative overflow-hidden border-2 px-4 py-2 flex items-center gap-2
                      ${
                        acquisitionStatus === "ongoing"
                          ? "border-yellow-500 text-yellow-600"
                          : acquisitionStatus === "completed"
                          ? "border-green-500 text-green-600"
                          : "border-gray-300 text-gray-600"
                      }
                    `}
                  >
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        acquisitionStatus === "ongoing"
                          ? "bg-yellow-500 animate-pulse"
                          : acquisitionStatus === "completed"
                          ? "bg-green-500"
                          : "bg-gray-400"
                      }`}
                    ></div>
                    <span className="font-medium">
                      {acquisitionStatus === "ongoing"
                        ? "Running"
                        : acquisitionStatus === "completed"
                        ? "Completed"
                        : "Stopped"}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-4">
                  <div className="space-y-4">
                    <h4 className="font-medium">Acquisition Status</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span className="font-medium">
                          {acquisitionProgress.toFixed(2)}%
                        </span>
                      </div>
                      <Progress
                        value={acquisitionProgress}
                        className={`w-full h-2.5 ${
                          acquisitionProgress === 100
                            ? "bg-green-500"
                            : "bg-blue-500"
                        }`}
                      />
                      <p className="text-xs text-gray-500 mt-2">
                        {acquisitionStatus === "ongoing"
                          ? "Acquisition is currently in progress. Please wait until it completes."
                          : acquisitionStatus === "completed"
                          ? "Acquisition has been completed successfully."
                          : "System is ready to start a new content acquisition."}
                      </p>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <Button
              onClick={onUpdate}
              disabled={isAcquisitionRunning}
              className={`
                relative overflow-hidden group transition-all duration-300
                ${
                  acquisitionStatus === "ongoing"
                    ? "bg-yellow-500 hover:bg-yellow-600 text-white"
                    : acquisitionStatus === "completed"
                    ? "bg-green-500 hover:bg-green-600 text-white"
                    : "bg-blue-500 hover:bg-blue-600 text-white"
                }
              `}
            >
              {/* Animated background effect */}
              <div className="absolute inset-0 w-full h-full">
                <div
                  className={`
                  absolute inset-0 opacity-20 
                  ${
                    acquisitionStatus === "ongoing"
                      ? "animate-pulse-fast"
                      : acquisitionStatus === "ready"
                      ? "animate-glow"
                      : ""
                  }
                `}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent animate-shimmer"></div>
                </div>
              </div>

              {/* Button content */}
              <span className="relative flex items-center gap-2 z-10">
                <Power
                  className={`h-4 w-4 ${
                    acquisitionStatus === "ongoing"
                      ? "animate-spin-slow"
                      : acquisitionStatus === "ready"
                      ? "animate-pulse"
                      : ""
                  }`}
                />
                <span>
                  {acquisitionStatus === "ongoing"
                    ? "Processing..."
                    : acquisitionStatus === "completed"
                    ? "Completed"
                    : "Launch Acquisition"}
                </span>
              </span>
            </Button>
          </div>
        )}

        {type === "monitored" && (
          <Button
            onClick={onAddContent}
            className="bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] hover:from-[#9946c7] hover:via-[#fd3434] hover:to-[#fcbc5c] text-white shadow-md hover:shadow-lg transition-all duration-200"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Content
          </Button>
        )}
      </div>
    </div>
  );
}
