import { Button } from "@/components/ui/button";
import { Power } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { ContentStatusDisplay } from "@/components/content/ui/ContentStatusDisplay";

interface ExtractionButtonProps {
  /**
   * Current progress of the process (e.g. "45.2%")
   */
  progress: string;
  /**
   * Whether the process is currently running
   */
  isProcessRunning?: boolean;
  /**
   * Function to call when starting the process
   */
  onLaunch: () => Promise<{ success: boolean; dispatched?: number; total?: number } | undefined>;
  /**
   * Process type label (e.g. "Acquisition", "Video Extraction")
   */
  processType: string;
  /**
   * Optional timestamp of the last successful process
   */
  lastProcessTimestamp?: Date | null;
  /**
   * Whether to allow multiple processes per day
   */
  allowMultiplePerDay?: boolean;
  /**
   * Custom button text for each state
   */
  buttonText?: {
    ready?: string;
    launching?: string;
    inProgress?: string;
    completed?: string;
    alreadyRun?: string;
  };
}

export function ExtractionButton({
  progress,
  isProcessRunning = false,
  onLaunch,
  processType = "Process",
  lastProcessTimestamp = null,
  allowMultiplePerDay = false,
  buttonText,
}: ExtractionButtonProps) {
  const progressValue = parseFloat(progress);
  const [localStatus, setLocalStatus] = useState<
    "ongoing" | "completed" | "ready"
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

  // Override the isProcessRunning prop if process is not from today and multiple per day are not allowed
  const effectiveProcessRunning = (!allowMultiplePerDay && isToday) ? isProcessRunning : false;
  
  // Manage process status
  useEffect(() => {
    // If this is the initial mount of the component, don't show any toast
    // Just set the appropriate state based on progress and isToday
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      
      if (Math.round(progressValue) >= 100 && (!allowMultiplePerDay && isToday)) {
        setLocalStatus("completed");
        
        // Set up timer to reset to ready
        const timer = setTimeout(() => {
          setLocalStatus("ready");
        }, 5000);
        return () => clearTimeout(timer);
      } else if (effectiveProcessRunning) {
        setLocalStatus("ongoing");
      } else {
        setLocalStatus("ready");
      }
      return; // Skip the rest of the effect on initial mount
    }
    
    // For subsequent renders, handle state transitions normally
    if (Math.round(progressValue) >= 100) {
      if (!allowMultiplePerDay && isToday) {
        // Only show completion toast if we're transitioning from ongoing to completed
        // and we haven't shown it yet
        if (localStatus === "ongoing" && !hasShownCompletionToastRef.current) {
          toast.success(`${processType} Completed`, {
            description: `${processType} has been successfully completed.`,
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
    } else if (effectiveProcessRunning) {
      hasShownCompletionToastRef.current = false;
      setLocalStatus("ongoing");
      setIsLaunching(false);
    } else if (localStatus === "ongoing" && !effectiveProcessRunning) {
      hasShownCompletionToastRef.current = false;
      setLocalStatus("ready");
      setIsLaunching(false);
    }
  }, [effectiveProcessRunning, progressValue, localStatus, isToday, allowMultiplePerDay, processType]);

  const processStatus = localStatus;
  
  // Format the last process date for display
  const formattedLastProcessDate = lastProcessTimestamp 
    ? new Intl.DateTimeFormat('en-US', {
        dateStyle: 'full',
        timeStyle: 'short'
      }).format(lastProcessTimestamp)
    : `No previous ${processType.toLowerCase()}`;
  
  // Determine if button should be disabled
  const isButtonDisabled = isLaunching || ((!allowMultiplePerDay) && isToday);

  // Handler for launching process with loading state
  const handleLaunchProcess = async () => {
    // Create a unique ID for the loading toast
    const loadingToastId = `${processType.toLowerCase()}-loading`;
    
    // Immediately show loading toast and set launching state
    setIsLaunching(true);
    toast.loading(`Launching ${processType}`, {
      id: loadingToastId,
      description: `Preparing to start ${processType.toLowerCase()}...`,
    });
    
    try {
      // Small delay to ensure loading toast appears
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Call the onLaunch function
      const response = await onLaunch();
      
      // Dismiss the loading toast immediately
      toast.dismiss(loadingToastId);
      
      // Short delay before showing success toast
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // Check if we have a response with success status
      if (response && response.success) {
        // Show success toast with the API response details
        const successMessage = `${processType} Launched Successfully`;
        let descriptionMessage = `Started ${processType.toLowerCase()} process.`;
        
        if (response.dispatched !== undefined && response.total !== undefined) {
          descriptionMessage = `Dispatched ${response.dispatched.toLocaleString()} items with ${response.total - response.dispatched} errors.`;
        }
        
        toast.success(successMessage, {
          description: descriptionMessage,
        });
        
        // Update local state immediately to show processing state
        setLocalStatus("ongoing");
      } else {
        // Show error toast
        toast.error(`${processType} Launch Failed`, {
          description: `Failed to start ${processType.toLowerCase()}. Please try again.`,
        });
        
        // Reset launching state
        setIsLaunching(false);
      }
    } catch (error) {
      console.error(`Failed to launch ${processType.toLowerCase()}:`, error);
      
      // Dismiss the loading toast
      toast.dismiss(loadingToastId);
      
      // Short delay before showing error toast
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // Show error toast
      toast.error(`${processType} Failed`, {
        description: `Failed to start ${processType.toLowerCase()}. Please try again.`,
      });
      
      // Reset launching state
      setIsLaunching(false);
    }
  };

  // Default button texts
  const defaultButtonText = {
    ready: `Launch ${processType}`,
    launching: "Launching...",
    inProgress: "Processing...",
    completed: "Completed",
    alreadyRun: `Already Run Today`
  };

  // Merge provided button text with defaults
  const finalButtonText = {
    ...defaultButtonText,
    ...buttonText
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-3">
        <ContentStatusDisplay progress={progress} />

        <Button
          onClick={handleLaunchProcess}
          disabled={isButtonDisabled}
          className={`
            relative overflow-hidden group transition-all duration-300
            ${
              isLaunching
                ? "bg-blue-400 text-white"
                : processStatus === "ongoing"
                ? "bg-yellow-500 hover:bg-yellow-600 text-white"
                : processStatus === "completed"
                ? "bg-green-500 hover:bg-green-600 text-white"
                : (!allowMultiplePerDay && isToday)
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
                isLaunching || processStatus === "ongoing"
                  ? "animate-pulse-fast"
                  : processStatus === "ready"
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
                isLaunching || processStatus === "ongoing"
                  ? "animate-spin-slow"
                  : processStatus === "ready"
                  ? "animate-pulse"
                  : ""
              }`}
            />
            <span>
              {isLaunching
                ? finalButtonText.launching
                : processStatus === "ongoing"
                ? finalButtonText.inProgress
                : (!allowMultiplePerDay && isToday) && processStatus === "completed"
                ? finalButtonText.completed
                : (!allowMultiplePerDay && isToday)
                ? finalButtonText.alreadyRun
                : finalButtonText.ready}
            </span>
          </span>
        </Button>
      </div>
      
      {/* Last process date display */}
      {lastProcessTimestamp && (
        <div className="text-sm text-gray-500">
          Last {processType.toLowerCase()}: {formattedLastProcessDate}
        </div>
      )}
    </div>
  );
}
