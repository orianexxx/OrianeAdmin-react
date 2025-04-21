import { Button } from "@/components/ui/button";
import { Power, Plus, ClipboardList } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useEffect, useState, useRef } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import useApi from "@/hooks/useApi";
import { toast } from "sonner";

interface ContentHeaderProps {
  type: "monitored" | "watched";
  refreshingContentCode: string | null;
  progress: string;
  total: number;
  usersTotal: number;
  usersUpdated: number;
  onUpdate: () => Promise<{ success: boolean; dispatched: number; total: number } | undefined>;
  onAddContent: () => void;
  isAcquisitionRunning?: boolean;
}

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
  progress,
  total,
  usersTotal,
  usersUpdated,
  onUpdate,
  onAddContent,
  isAcquisitionRunning = false,
}: ContentHeaderProps) {
  const acquisitionProgress = parseFloat(progress);
  const [localStatus, setLocalStatus] = useState<
    "ongoing" | "completed" | "ready"
  >("ready");
  const [isLaunching, setIsLaunching] = useState(false);
  
  // Use refs to track both component mount state and toast display state
  const isInitialMountRef = useRef(true);
  const hasShownCompletionToastRef = useRef(false);
  
  const { get } = useApi();
  const { lastAcquisitionTimestamp } = get;
  const [lastAcquisitionDate, setLastAcquisitionDate] = useState<Date | null>(null);
  const [isToday, setIsToday] = useState(false);
  const timestampFetchedRef = useRef(false);
  
  // Fetch the last acquisition timestamp only once
  useEffect(() => {
    const fetchLastTimestamp = async () => {
      if (timestampFetchedRef.current) return;
      
      try {
        timestampFetchedRef.current = true;
        const timestamp = await lastAcquisitionTimestamp();
        if (timestamp) {
          const date = new Date(timestamp);
          const now = new Date();
          
          setLastAcquisitionDate(date);
          
          // Check if it's today
          const isAcquisitionToday = 
            date.getDate() === now.getDate() &&
            date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear();
              
          setIsToday(isAcquisitionToday);
        }
      } catch (error) {
        console.error("Failed to fetch last acquisition timestamp:", error);
        timestampFetchedRef.current = false;
      }
    };

    fetchLastTimestamp();
  }, []);

  // Override the isAcquisitionRunning prop if acquisition is not from today
  const effectiveAcquisitionRunning = isToday ? isAcquisitionRunning : false;
  
  useEffect(() => {
    // If this is the initial mount of the component, don't show any toast
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      
      if (Math.round(acquisitionProgress) >= 100 && isToday) {
        setLocalStatus("completed");
        
        // Set up timer to reset to ready
        const timer = setTimeout(() => {
          setLocalStatus("ready");
        }, 5000);
        return () => clearTimeout(timer);
      } else if (effectiveAcquisitionRunning) {
        setLocalStatus("ongoing");
      } else {
        setLocalStatus("ready");
      }
      return; // Skip the rest of the effect on initial mount
    }
    
    // For subsequent renders, handle state transitions normally
    if (Math.round(acquisitionProgress) >= 100) {
      if (isToday) {
        // Only show completion toast if we're transitioning from ongoing to completed
        // and we haven't shown it yet
        if (localStatus === "ongoing" && !hasShownCompletionToastRef.current) {
          toast.success("Acquisition Completed", {
            description: "Content acquisition has been successfully completed.",
          });
          hasShownCompletionToastRef.current = true;
        }
        
        setLocalStatus("completed");
        
        // Reset to ready state after 5 seconds
        const timer = setTimeout(() => {
          setLocalStatus("ready");
        }, 5000);
        return () => clearTimeout(timer);
      } else {
        setLocalStatus("ready");
      }
    } else if (effectiveAcquisitionRunning) {
      hasShownCompletionToastRef.current = false;
      setLocalStatus("ongoing");
      setIsLaunching(false);
    } else if (localStatus === "ongoing" && !effectiveAcquisitionRunning) {
      hasShownCompletionToastRef.current = false;
      setLocalStatus("ready");
      setIsLaunching(false);
    }
  }, [effectiveAcquisitionRunning, acquisitionProgress, localStatus, isToday]);

  // // Show toast when acquisition starts running
  // useEffect(() => {
  //   if (effectiveAcquisitionRunning && localStatus === "ongoing") {
  //     toast.info("Acquisition Started", {
  //       description: "Content acquisition process has begun.",
  //     });
  //   }
  // }, [effectiveAcquisitionRunning, localStatus]);

  const acquisitionStatus = localStatus;
  
  // Format the last acquisition date for display
  const formattedLastAcquisitionDate = lastAcquisitionDate 
    ? new Intl.DateTimeFormat('en-US', {
        dateStyle: 'full',
        timeStyle: 'short'
      }).format(lastAcquisitionDate)
    : 'No previous acquisition';
  
  // Revised logic - make sure the button is enabled if not acquired today
  const isButtonDisabled = isLaunching || isToday;

  // Handler for launching acquisition with loading state
  const handleLaunchAcquisition = async () => {
    // Create a unique ID for the loading toast
    const loadingToastId = "acquisition-loading";
    
    // Immediately show loading toast and set launching state - do this synchronously
    setIsLaunching(true);
    toast.loading("Launching Acquisition", {
      id: loadingToastId,
      description: "Preparing to start content acquisition...",
    });
    
    try {
      // Small delay to ensure loading toast appears
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Call the original onUpdate function
      const response = await onUpdate();
      
      // Dismiss the loading toast immediately
      toast.dismiss(loadingToastId);
      
      // Short delay before showing success toast
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // Check if we have a response with success status
      if (response && response.success) {
        // Show success toast with the API response details
        toast.success("Acquisition Launched Successfully", {
          description: `Dispatched ${response.dispatched.toLocaleString()} watched users with ${response.total - response.dispatched} errors.`,
        });
        
        // Update local state immediately to show processing state
        setLocalStatus("ongoing");
        
        // Update lastAcquisitionDate to today and set isToday to true
        const today = new Date();
        setLastAcquisitionDate(today);
        setIsToday(true);
      } else {
        // Show error toast
        toast.error("Acquisition Launch Failed", {
          description: "Failed to start content acquisition. Please try again.",
        });
        
        // Reset launching state
        setIsLaunching(false);
      }
    } catch (error) {
      console.error("Failed to launch acquisition:", error);
      
      // Dismiss the loading toast
      toast.dismiss(loadingToastId);
      
      // Short delay before showing error toast
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // Show error toast
      toast.error("Acquisition Failed", {
        description: "Failed to start content acquisition. Please try again.",
      });
      
      // Reset launching state
      setIsLaunching(false);
    }
  };

  return (
    <div className="flex justify-between items-center mb-6">
      <style dangerouslySetInnerHTML={animationStyles} />
      <div className="flex items-center gap-3">
        <div className="bg-gradient-to-br from-violet-500 to-fuchsia-600 p-2.5 rounded-xl shadow-md">
          <ClipboardList className="h-5 w-5 text-white" />
        </div>
        <h2 className="text-2xl font-semibold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 bg-clip-text text-transparent">
          Content List
        </h2>
      </div>
    
      <div className="flex items-center gap-3">
        {type === "watched" && (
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
                          : "Standing by"}
                      </span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-1.5">
                      <h4 className="font-medium">Acquisition Status</h4>
                      <p className="text-xs text-gray-500">
                        {acquisitionStatus === "ongoing"
                          ? "Acquisition is currently in progress. Please wait until it completes."
                          : acquisitionStatus === "completed"
                          ? "Acquisition has been completed successfully."
                          : "System is ready to start a new content acquisition."}
                      </p>
                      <div className="space-y-1 pt-1">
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
                              : "bg-gray-300"
                          }`}
                        />
                        <div className="flex justify-between text-xs pt-1">
                          <span>Total watched content acquired:</span>
                          <span className="font-medium">{total.toLocaleString()}
                            <span className="font-normal"> videos</span>
                          </span>
                        </div>
                        <div className="flex justify-between text-xs pt-1">
                          <span>Watched users updated:</span>
                          <span className="font-medium">{usersUpdated.toLocaleString()}
                            <span className="font-normal"> users</span>
                          </span>
                        </div>
                        <div className="flex justify-between text-xs pt-1">
                          <span>Watched users not updated:</span>
                          <span className="font-medium">{(usersTotal - usersUpdated).toLocaleString()}
                            <span className="font-normal"> users</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              <Button
                onClick={handleLaunchAcquisition}
                disabled={isButtonDisabled}
                className={`
                  relative overflow-hidden group transition-all duration-300
                  ${
                    isLaunching
                      ? "bg-blue-400 text-white"
                      : acquisitionStatus === "ongoing"
                      ? "bg-yellow-500 hover:bg-yellow-600 text-white"
                      : acquisitionStatus === "completed"
                      ? "bg-green-500 hover:bg-green-600 text-white"
                      : isToday
                      ? "bg-gray-400 text-white cursor-not-allowed"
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
                      isLaunching || acquisitionStatus === "ongoing"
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
                <span className="relative flex items-center gap-2">
                  <Power
                    className={`h-4 w-4 ${
                      isLaunching || acquisitionStatus === "ongoing"
                        ? "animate-spin-slow"
                        : acquisitionStatus === "ready"
                        ? "animate-pulse"
                        : ""
                    }`}
                  />
                  <span>
                    {isLaunching
                      ? "Launching..."
                      : acquisitionStatus === "ongoing"
                      ? "Processing..."
                      : isToday && acquisitionStatus === "completed"
                      ? "Completed"
                      : isToday
                      ? "Already Acquired Today"
                      : "Launch Acquisition"}
                  </span>
                </span>
              </Button>
            </div>
            
            {/* Last acquisition date display */}
            <div className="text-sm text-gray-500">
              Last acquisition: {formattedLastAcquisitionDate}
            </div>
          </div>
        )}

        {type === "monitored" && (
          <>
            <Button
              onClick={onAddContent}
              className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white shadow-md"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Content
            </Button>
            <div className="h-16" />
          </>
        )}
      </div>
    </div>
  );
}
