import { useEffect, useState, useRef } from "react";
import { Layers } from "lucide-react";
import { toast } from "sonner";
import * as Progress from "@radix-ui/react-progress";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import useApi from "@/hooks/useApi";

interface ExtractionButtonProps {
  lastProcessTimestamp?: Date | null;
  allowMultiplePerDay?: boolean;
  buttonText?: {
    ready?: string;
    launching?: string;
    inProgress?: string;
    completed?: string;
    alreadyRun?: string;
  };
}

const UPDATE_EVERY = 10; // seconds

export function ExtractionButton({
  lastProcessTimestamp = null,
  allowMultiplePerDay = false,
  buttonText,
}: ExtractionButtonProps) {
  const { get } = useApi();
  const [lastExtractionTimestamp, setLastExtractionTimestamp] = useState<string | null>(null);
  const [currentProgress, setCurrentProgress] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const [extracted, setExtracted] = useState<number>(0);
  const [downloaded, setDownloaded] = useState<number>(0);
  const [extractionStatus, setExtractionStatus] = useState<
    "running" | "completed" | "ready"
  >("ready");
  const [isLaunching, setIsLaunching] = useState(false);
  
  // Use refs to track both component mount state and toast display state
  const isInitialMountRef = useRef(true);
  const hasShownCompletionToastRef = useRef(false);
  
  // Check if the last process was today
  const [isToday, setIsToday] = useState(false);
  
  // Calculate if last process was today
  useEffect(() => {
    if (lastProcessTimestamp) {
      const date = new Date(lastProcessTimestamp);
      const now = new Date();
      
      // Check if it's today
      const isProcessToday = 
        date.getDate() === now.getDate() &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear();
          
      setIsToday(isProcessToday);
    } else {
      setIsToday(false);
    }
  }, [lastProcessTimestamp]);

  const effectiveProcessRunning = extractionStatus === "running";
  
  // Fetch progress updates regularly
  useEffect(() => {
    // Only fetch progress if process is running
    // if (!effectiveProcessRunning) return;
    
    const fetchProgress = async () => {
      try {
        const progressData = await get.getRunExtractVideosAllProgress();
        if (progressData) {
          setCurrentProgress(progressData.progress);
          setTotal(progressData.total);
          setExtracted(progressData.extracted);
          setDownloaded(progressData.downloaded);
        }
      } catch (error) {
        console.error("Error fetching extraction progress:", error);
      }
    };
    
    // Fetch immediately
    fetchProgress();
    
    // Set up interval for regular updates
    const intervalId = setInterval(fetchProgress, UPDATE_EVERY * 1000);
    
    // Clean up interval on unmount or when process stops
    return () => clearInterval(intervalId);
  }, [effectiveProcessRunning]);

  // Manage process status
  useEffect(() => {
    // If this is the initial mount of the component, don't show any toast
    // Just set the appropriate state based on progress and isToday
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      
      if (Math.round(currentProgress) >= 100 && (!allowMultiplePerDay && isToday)) {
        setExtractionStatus("completed");
        
        // Set up timer to reset to ready
        const timer = setTimeout(() => {
          setExtractionStatus("ready");
        }, 5000);
        return () => clearTimeout(timer);
      } else if (effectiveProcessRunning) {
        setExtractionStatus("running");
      } else {
        setExtractionStatus("ready");
      }
      return; // Skip the rest of the effect on initial mount
    }
    
    // For subsequent renders, handle state transitions normally
      if (Math.round(currentProgress) >= 100) {
      if (!allowMultiplePerDay && isToday) {
        // Only show completion toast if we're transitioning from running to completed
        // and we haven't shown it yet
        if (extractionStatus === "running" && !hasShownCompletionToastRef.current) {
          toast.success(`Extraction completed`, {
            description: `Extraction has been successfully completed.`,
          });
          hasShownCompletionToastRef.current = true;
        }
        
        setExtractionStatus("completed");
        
        // Reset to ready state after 5 seconds
        const timer = setTimeout(() => {
          setExtractionStatus("ready");
        }, 5000);
        return () => clearTimeout(timer);
      } else {
        setExtractionStatus("ready");
      }
    } else if (effectiveProcessRunning) {
      hasShownCompletionToastRef.current = false;
      if (effectiveProcessRunning) {
        setExtractionStatus("running");
        setIsLaunching(false);
      } else if (extractionStatus === "running") {
        hasShownCompletionToastRef.current = false;
        setExtractionStatus("ready");
        setIsLaunching(false);
      }
    }
  }, [effectiveProcessRunning, currentProgress, extractionStatus, isToday, allowMultiplePerDay]);

  // Determine if button should be disabled
  const isButtonDisabled = isLaunching || ((!allowMultiplePerDay) && isToday);

  // Handler for launching process with loading state
  const handleLaunchProcess = async () => {
    // Create a unique ID for the loading toast
    const loadingToastId = `extraction-loading`;
    
    // Immediately show loading toast and set launching state
    setIsLaunching(true);
    toast.loading(`Launching extraction`, {
      id: loadingToastId,
      description: `Preparing to start extraction...`,
    });
    
    try {
      // Small delay to ensure loading toast appears
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Call the API directly
      const response = await get.runExtractVideosAll();
      
      // Dismiss the loading toast immediately
      toast.dismiss(loadingToastId);
      
      // Short delay before showing success toast
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // Check if we have a valid response with the expected properties
      if (response && response.dispatched !== undefined && response.total !== undefined) {
        // Show success toast with the API response details
        const successMessage = `Extraction launched successfully`;
        const descriptionMessage = `Dispatched ${response.dispatched.toLocaleString()} items with ${response.total - response.dispatched} errors.`;
        
        toast.success(successMessage, {
          description: descriptionMessage,
        });
        
        // Update local state immediately to show processing state
        setExtractionStatus("running");
        
        // Set up polling for progress updates
        // (This is already handled by our useEffect)
      } else {
        // Show error toast
        toast.error(`Extraction launch failed`, {
          description: `Failed to start extraction. Please try again.`,
        });
        
        // Reset launching state
        setIsLaunching(false);
      }
    } catch (error) {
      console.error(`Failed to launch extraction:`, error);
      
      // Dismiss the loading toast
      toast.dismiss(loadingToastId);
      
      // Short delay before showing error toast
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // Show error toast
      toast.error(`Extraction launch failed`, {
        description: `Failed to start extraction. Please try again.`,
      });
      
      // Reset launching state
      setIsLaunching(false);
    }
  };

  // Default button texts
  const defaultButtonText = {
    ready: `Launch extraction`,
    launching: "Launching extraction...",
    inProgress: "Processing extraction...",
    completed: "Completed",
    alreadyRun: `Already Run Today`
  };

  // Merge provided button text with defaults
  const finalButtonText = {
    ...defaultButtonText,
    ...buttonText
  };

  // Fetch the last extraction timestamp
  useEffect(() => {
    const fetchLastExtractionTimestamp = async () => {
      try {
        const timestamp = await get.lastExtractionTimestamp();
        if (timestamp) {
          setLastExtractionTimestamp(timestamp);
        }
      } catch (error) {
        console.error("Error fetching last extraction timestamp:", error);
      }
    };
    
    fetchLastExtractionTimestamp();
  }, [get]);

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-3">
      <Button
          onClick={handleLaunchProcess}
          disabled={isButtonDisabled}
          className={`
            relative overflow-hidden group transition-all duration-300
            ${
              isLaunching
                ? "bg-purple-400 text-white"
                : extractionStatus === "running"
                ? "bg-purple-500 hover:bg-purple-600 text-white"
                : extractionStatus === "completed"
                ? "bg-purple-500 hover:bg-purple-600 text-white"
                : (!allowMultiplePerDay && isToday)
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-purple-500 hover:bg-purple-600 text-white"
            }
          `}
        >
          {/* Animated background effect */}
          <div className="absolute inset-0 w-full h-full">
            <div
              className={`
              absolute inset-0 opacity-20 
              ${
                isLaunching || extractionStatus === "running"
                  ? "animate-pulse-fast"
                  : extractionStatus === "ready"
                  ? "animate-glow"
                  : ""
              }
            `}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent animate-shimmer"></div>
            </div>
          </div>

          {/* Button content */}
          <span className="relative flex items-center gap-2">
            <Layers
              className={`h-4 w-4 ${
                isLaunching || extractionStatus === "running"
                  ? "animate-spin-slow"
                  : extractionStatus === "ready"
                  ? "animate-pulse"
                  : ""
              }`}
            />
            <span>
              {isLaunching
                ? finalButtonText.launching
                : extractionStatus === "running"
                ? finalButtonText.inProgress
                : (!allowMultiplePerDay && isToday) && extractionStatus === "completed"
                ? finalButtonText.completed
                : (!allowMultiplePerDay && isToday)
                ? finalButtonText.alreadyRun
                : finalButtonText.ready}
            </span>
          </span>
        </Button>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={`
                      relative overflow-hidden border-2 px-4 py-2 flex items-center gap-2
                      ${
                        extractionStatus === "running"
                          ? "border-yellow-500 text-yellow-600"
                          : extractionStatus === "completed"
                          ? "border-purple-500 text-purple-600"
                          : "border-gray-300 text-gray-600"
                      }
                    `}
                  >
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        extractionStatus === "running"
                          ? "bg-yellow-500 animate-pulse"
                          : extractionStatus === "completed"
                          ? "bg-purle-500"
                          : "bg-gray-400"
                      }`}
                    ></div>
                    <span className="font-medium">
                        {extractionStatus === "running"
                        ? "Running"
                        : extractionStatus === "completed"
                        ? "Completed"
                        : "Standing by"}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96">
                  <div className="space-y-2">
                    <h4 className="font-medium">Extraction Status</h4>
                    <p className="text-[13px] text-gray-500">
                      {extractionStatus === "running"
                        ? "Extraction is currently in progress. Please wait until it completes."
                        : extractionStatus === "completed"
                        ? "Extraction has been completed successfully."
                        : "System is ready to start frames and embeddings extraction."}
                    </p>
                    <div className="space-y-1.5 pt-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span className="font-medium">
                          {currentProgress.toFixed(2)}%
                        </span>
                      </div>
                      <Progress.Root
                        value={Math.min(currentProgress, 100)}
                        className="h-2 w-full bg-gray-300 overflow-hidden rounded"
                      >
                        <Progress.Indicator
                          className="bg-purple-500 h-full"
                          style={{
                            width: `${Math.min(currentProgress, 100)}%`,
                            transition: "width 0.3s ease",
                          }}
                        />
                      </Progress.Root>
                      <div className="flex justify-between text-xs pt-1">
                        <span>Total videos acquired:</span>
                        <span className="font-medium">{total.toLocaleString()}
                          <span className="font-normal"> videos</span>
                        </span>
                      </div>
                      <div className="flex justify-between text-xs pt-1">
                        <span>Total videos downloaded:</span>
                        <span className="font-medium">{downloaded.toLocaleString()}
                          <span className="font-normal"> videos</span>
                        </span>
                      </div>
                      <div className="flex justify-between text-xs pt-1">
                        <span>Videos extracted:</span>
                        <span className="font-medium">{extracted.toLocaleString()}
                          <span className="font-normal"> videos</span>
                        </span>
                      </div>
                      <div className="flex justify-between text-xs pt-1">
                        <span>Videos not extracted:</span>
                        <span className="font-medium">{(total - extracted).toLocaleString()}
                          <span className="font-normal"> videos</span>
                        </span>
                      </div>
                      <div className="flex text-[12px] text-gray-600 w-full text-start pt-2">
                        {lastExtractionTimestamp ? (
                          <>
                            Last extraction on{" "}
                            {new Intl.DateTimeFormat('en-US', {
                              dateStyle: 'full',
                              timeStyle: 'short'
                            }).format(new Date(lastExtractionTimestamp))}
                          </>
                        ) : (
                          "No extraction data available"
                        )}
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>
      </div>      
      
      {/* Last process date display
      {lastProcessTimestamp && (
        <div className="text-xs text-gray-500">
          Last extraction: {formattedLastProcessDate}
        </div>
      )}
      
      {/* Last extraction timestamp from API
      {lastExtractionTimestamp && (
        <div className="text-[13px] text-gray-500">
          Last extraction: {new Intl.DateTimeFormat('en-US', {
            dateStyle: 'full',
            timeStyle: 'short'
          }).format(new Date(lastExtractionTimestamp))}
        </div>
      )} */}
    </div>
  );
}
