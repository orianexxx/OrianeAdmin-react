import { Button } from "@/components/ui/button";
import { RefreshCw, Power } from "lucide-react";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";

interface ContentHeaderProps {
  type: "monitored" | "watched";
  isRefreshing: boolean;
  updateProgress: string;
  refreshProgress: string;
  onRefresh: () => void;
  onUpdate: () => void;
  onAddContent: () => void;
}

export function ContentHeader({
  type,
  isRefreshing,
  updateProgress,
  refreshProgress,
  onRefresh,
  onUpdate,
  onAddContent,
}: ContentHeaderProps) {
  const isAcquisitionReady =
    Math.round(Number(updateProgress.split("%")[0])) === 0;

  return (
    <div className="flex justify-between items-center mb-6">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold">Content List</h1>
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw
            className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`}
          />
          Refresh
          {isRefreshing && refreshProgress && (
            <span className="ml-2 text-xs text-blue-500">
              {refreshProgress}
            </span>
          )}
        </Button>
      </div>

      <div className="flex items-center gap-3">
        {type === "watched" && (
          <div className="flex items-center gap-3">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="relative flex items-center gap-2 bg-white rounded-lg border shadow-sm px-3 py-2">
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-gray-500">
                        Status
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="relative w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`absolute top-0 left-0 h-full rounded-full transition-all duration-500 ease-out ${
                              isAcquisitionReady
                                ? "bg-green-500"
                                : "bg-blue-500"
                            }`}
                            style={{ width: updateProgress }}
                          ></div>
                        </div>
                        <span
                          className={`text-xs font-bold ${
                            isAcquisitionReady
                              ? "text-green-600"
                              : "text-blue-600"
                          }`}
                        >
                          {updateProgress}
                        </span>
                      </div>
                    </div>
                    {!isAcquisitionReady && (
                      <div className="absolute -top-1 -right-1">
                        <span className="flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                        </span>
                      </div>
                    )}
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top" className="p-0 overflow-hidden">
                  <div className="p-3 max-w-xs">
                    <div className="space-y-2">
                      <h4 className="font-medium">
                        {isAcquisitionReady
                          ? "Ready for acquisition"
                          : "Acquisition in progress"}
                      </h4>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Progress</span>
                          <span>{updateProgress}</span>
                        </div>
                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isAcquisitionReady
                                ? "bg-green-500"
                                : "bg-blue-500"
                            }`}
                            style={{ width: updateProgress }}
                          ></div>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500">
                        {isAcquisitionReady
                          ? "System is ready to start a new content acquisition."
                          : "Please wait until the current acquisition process completes."}
                      </p>
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Button
              onClick={onUpdate}
              disabled={!isAcquisitionReady}
              className={`relative group ${
                isAcquisitionReady
                  ? "bg-blue-500 hover:bg-blue-600 text-white border-2 border-blue-500 hover:border-blue-600"
                  : "bg-gray-100 text-gray-500 border-2 border-gray-300 cursor-not-allowed"
              } transition-all duration-300`}
            >
              <Power
                className={`h-4 w-4 mr-2 ${
                  !isAcquisitionReady
                    ? "animate-pulse text-gray-400"
                    : "group-hover:animate-pulse"
                }`}
              />
              {isAcquisitionReady
                ? "Launch Acquisition"
                : "Acquisition in Progress"}
              {!isAcquisitionReady && (
                <div className="absolute inset-0 border-2 border-gray-300 rounded-md animate-pulse"></div>
              )}
            </Button>
          </div>
        )}

        {type === "monitored" && (
          <Button
            onClick={onAddContent}
            className="bg-green-500 hover:bg-green-600 text-white transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20"
          >
            Add Content
          </Button>
        )}
      </div>
    </div>
  );
}
