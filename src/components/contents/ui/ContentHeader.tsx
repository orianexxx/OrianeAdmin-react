import { useEffect, useState, useRef } from "react";
import { Plus, ClipboardList, DownloadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,   
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CommonTabs, TabContent } from "@/components/common/Tabs";
import { ProgressBar } from "@/components/common/ProgressBar";
import useApi from "@/hooks/useApi";

interface ContentHeaderProps {
  type: "monitored" | "watched";
  refreshingContentCode: string | null;
  progress: string;
  total: number;
  downloaded: number;
  usersTotal: number;
  usersUpdated: number;
  onUpdate: () => Promise<{ success: boolean; dispatched: number; total: number } | undefined>;
  onAddContent: () => void;
  isAcquisitionRunning?: boolean;
  onTabChange: (value: "monitored" | "watched") => void;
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
  downloaded,
  usersTotal,
  usersUpdated,
  onUpdate,
  onAddContent,
  isAcquisitionRunning = false,
  onTabChange,
}: ContentHeaderProps) {
  const acquisitionProgress = parseFloat(progress);
  const [localStatus, setLocalStatus] = useState<
    "ongoing" | "completed" | "ready"
  >("ready");
  const { get } = useApi();
  const { lastAcquisitionTimestamp } = get;
  const [isLaunching, setIsLaunching] = useState(false);  
  const [lastAcquisitionDate, setLastAcquisitionDate] = useState<Date | null>(null);
  const [isToday, setIsToday] = useState(false);
  const isInitialMountRef = useRef(true);
  const timestampFetchedRef = useRef(false);
  const hasShownCompletionToastRef = useRef(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  
  // Persist and restore isLaunching state
  useEffect(() => {
    // Check if there's a stored launching state on mount
    const storedLaunchingState = localStorage.getItem('isAcquisitionLaunching');
    if (storedLaunchingState === 'true') {
      setIsLaunching(true);
    }
    // Update localStorage when isLaunching changes
    return () => {
      if (isLaunching) {
        localStorage.setItem('isAcquisitionLaunching', 'true');
      } else {
        localStorage.removeItem('isAcquisitionLaunching');
      }
    };
  }, [isLaunching]);
  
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
        // If acquisition is running, make sure to clear launching state
        setIsLaunching(false);
        localStorage.removeItem('isAcquisitionLaunching');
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
          toast.success("Acquisition completed", {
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
      localStorage.removeItem('isAcquisitionLaunching');
    } else if (localStatus === "ongoing" && !effectiveAcquisitionRunning) {
      hasShownCompletionToastRef.current = false;
      setLocalStatus("ready");
      setIsLaunching(false);
      localStorage.removeItem('isAcquisitionLaunching');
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
  const isButtonDisabled = isLaunching || (isToday && acquisitionStatus !== "ready");

  // Handler for launching acquisition with loading state
  const handleLaunchAcquisition = async () => {
    // Create a unique ID for the loading toast
    const loadingToastId = "acquisition-loading";
    // Immediately show loading toast and set launching state - do this synchronously
    setIsLaunching(true);
    localStorage.setItem('isAcquisitionLaunching', 'true');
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
        toast.success("Acquisition launched successfully", {
          description: `Dispatched ${response.dispatched?.toLocaleString()} watched users with ${response.total - response.dispatched} errors.`,
        });
        // Force UI update with useState to trigger immediate re-render
        setLocalStatus("ongoing");
        setIsLaunching(false);
        setIsToday(true);
        setLastAcquisitionDate(new Date());
        // Clear the launching state from localStorage
        localStorage.removeItem('isAcquisitionLaunching');
      } else {
        // Show error toast
        toast.error("Acquisition launch failed", {
          description: "Failed to start content acquisition. Please try again.",
        });
        // Reset launching state
        setIsLaunching(false);
        localStorage.removeItem('isAcquisitionLaunching');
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
      localStorage.removeItem('isAcquisitionLaunching');
    }
  };

  // New handler to open the confirmation modal
  const handleOpenConfirmModal = () => {
    setIsConfirmModalOpen(true);
  };

  // Handler to confirm and actually launch the acquisition
  const handleConfirmAcquisition = () => {
    setIsConfirmModalOpen(false);
    handleLaunchAcquisition();
  };

  return (
    <>
      <div className="flex justify-between items-center ml-1 mb-6">
        <style dangerouslySetInnerHTML={animationStyles} />
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-violet-500 to-fuchsia-600 p-2.5 rounded-xl shadow-md">
            <ClipboardList className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 bg-clip-text text-transparent">
            Contents
          </h2>
        </div>
      </div>
      <div className="flex justify-between items-center mb-4">
        <CommonTabs
          tabs={[
            { value: "monitored", label: "Monitored" },
            { value: "watched", label: "Watched" }
          ]}
          value={type}
          onValueChange={(value) => onTabChange(value as "monitored" | "watched")}
          storeValueInLocalStorage={true}
          className="w-64"
        />
        <div className="flex justify-between items-center relative">
          {/* Monitored tab content */}
          <TabContent value="monitored" activeValue={type}>
            <Button
              onClick={onAddContent}
              className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white shadow-md"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Content
            </Button>
          </TabContent>
          {/* Watched tab content */}
          <TabContent value="watched" activeValue={type}>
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
                    <PopoverContent className="w-96">
                      <div className="space-y-1.5">
                        <h4 className="font-medium">Acquisition Status</h4>
                        <p className="text-[13px] text-gray-600">
                          {acquisitionStatus === "ongoing"
                            ? "Acquisition is currently in progress. Please wait until it completes."
                            : acquisitionStatus === "completed"
                            ? "Acquisition has been completed successfully."
                            : "System is ready to start a new content acquisition."}
                        </p>
                        <div className="space-y-1 pt-1">
                          <ProgressBar value={acquisitionProgress} />
                          <div className="flex justify-between text-xs pt-2">
                            <span className="text-gray-700">Total content acquired:</span>
                            <span className="font-medium">{total?.toLocaleString()}
                              <span className="font-normal"> videos</span>
                            </span>
                          </div>
                          <div className="flex justify-between text-xs pt-1">
                            <span className="text-gray-700">Downloaded content:</span>
                            <span className="font-medium">{downloaded?.toLocaleString()}
                              <span className="font-normal"> videos</span>
                            </span>
                          </div>
                          <div className="flex justify-between text-xs pt-1">
                            <span className="text-gray-700">Watched users updated:</span>
                            <span className="font-medium">{usersUpdated?.toLocaleString()}
                              <span className="font-normal"> users</span>
                            </span>
                          </div>
                          <div className="flex justify-between text-xs pt-1">
                            <span className="text-gray-700">Watched users not updated:</span>
                            <span className="font-medium">{(usersTotal - usersUpdated)?.toLocaleString()}
                              <span className="font-normal"> users</span>
                            </span>
                          </div>
                          <div className="text-[12px] text-gray-600 w-full text-start pt-2">
                            Last acquisition on {formattedLastAcquisitionDate}
                          </div>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
                <Button
                  onClick={handleOpenConfirmModal}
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
                    <DownloadCloud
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
                        ? "Already acquired today"
                        : "Launch acquisition"}
                    </span>
                  </span>
                </Button>
              </div>
            </div>
          </TabContent>
        </div>
      </div>
      
      {/* Acquisition Confirmation Modal */}
      <Dialog open={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Content Acquisition</DialogTitle>
            <DialogDescription className="text-sm pt-2">
              Are you sure you want to launch content acquisition? This process will update all watched users and may take some time to complete.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex justify-between sm:justify-between gap-2">
            <Button 
              variant="outline" 
              onClick={() => setIsConfirmModalOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleConfirmAcquisition}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              <DownloadCloud className="h-4 w-4" />
              Launch Acquisition
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
