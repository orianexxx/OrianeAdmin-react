import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";

interface ContentStatusDisplayProps {
  progress: string;
  total: number;
  fetched: number;
}

export const ContentStatusDisplay = ({
  progress,
  total,
  fetched,
}: ContentStatusDisplayProps) => {
  const is0Percent = Math.round(Number(progress.split("%")[0])) === 0;


  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="relative flex items-center gap-2 bg-white rounded-lg border shadow-sm px-3 py-2">
            <div className="flex flex-col">
              <span className="text-xs font-medium text-gray-500">Status</span>
              <div className="flex items-center gap-2">
                <div className="relative w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`absolute top-0 left-0 h-full rounded-full transition-all duration-500 ease-out ${
                      is0Percent ? "bg-green-500" : "bg-blue-500"
                    }`}
                    style={{ width: progress }}
                  ></div>
                </div>
                <span
                  className={`text-xs font-bold ${
                    is0Percent ? "text-green-600" : "text-blue-600"
                  }`}
                >
                  {progress}
                </span>
              </div>
            </div>
            {!is0Percent && (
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
                {is0Percent
                  ? "Ready for acquisition"
                  : "Acquisition in progress"}
              </h4>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Progress</span>
                  <span>{progress}</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      is0Percent ? "bg-green-500" : "bg-blue-500"
                    }`}
                    style={{ width: progress }}
                  ></div>
                </div>
              </div>
              <div className="flex justify-between text-xs">
                <span>Total</span>
                <span>{total}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>Fetched</span>
                <span>{fetched}</span>
              </div>
              <p className="text-xs text-gray-500">
                {is0Percent
                  ? "System is ready to start a new content acquisition."
                  : "Please wait until the current acquisition process completes."}
              </p>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
