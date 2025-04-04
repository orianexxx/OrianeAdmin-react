import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { ContentStatusDisplay } from "./ContentStatusDisplay";

interface ContentActionsProps {
  activeTab: "monitored" | "watched";
  isRefreshing: boolean;
  refreshProgress: string;
  handleContentRefresh: () => void;
  updateProgress: string;
  handleContentUpdate: () => void;
  onModalOpen: () => void;
}

export const ContentActions = ({
  activeTab,
  isRefreshing,
  refreshProgress,
  handleContentRefresh,
  updateProgress,
  handleContentUpdate,
  onModalOpen,
}: ContentActionsProps) => {
  return (
    <div className="flex items-center gap-4">
      {activeTab === "monitored" && (
        <Button
          className="bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] hover:from-[#9946c7] hover:via-[#fd3434] hover:to-[#fcbc5c] text-white shadow-md hover:shadow-lg transition-all duration-200"
          onClick={onModalOpen}
        >
          Add Content
        </Button>
      )}
      {activeTab === "watched" && (
        <div className="flex items-center gap-3">
          <ContentStatusDisplay progress={updateProgress} />
          <Button
            onClick={handleContentUpdate}
            disabled={Math.round(Number(updateProgress.split("%")[0])) === 0}
            className={`bg-blue-500 hover:bg-blue-600 text-white ${
              !updateProgress.includes("100%")
                ? "opacity-75 cursor-not-allowed"
                : ""
            }`}
          >
            Launch acquisition
          </Button>
        </div>
      )}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleContentRefresh}
              disabled={isRefreshing}
              className={`${isRefreshing ? "animate-spin" : ""}`}
            >
              <RefreshCw className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isRefreshing
              ? `Refresh in progress: ${refreshProgress}`
              : "Refresh content"}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};
