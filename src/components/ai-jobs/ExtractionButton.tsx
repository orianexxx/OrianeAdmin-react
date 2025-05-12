import { useEffect, useState, useRef } from "react";
import { Layers } from "lucide-react";
import { toast } from "sonner";
import * as Progress from "@radix-ui/react-progress";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import useApi from "@/hooks/useApi";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const UPDATE_EVERY = 11; // seconds
const ALLOW_MULTIPLE_PER_DAY = false;

// Add animation styles definition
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

export function ExtractionButton() {
  const { get } = useApi();
  const [lastExtractionTimestamp, setLastExtractionTimestamp] = useState<string | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [extractionProgress, setExtractionProgress] = useState<number>(0);
  const [embeddingsProgress, setEmbeddingsProgress] = useState<number>(0);
  const [extracted, setExtracted] = useState<number>(0);
  const [embedded, setEmbedded] = useState<number>(0);
  const [downloaded, setDownloaded] = useState<number>(0);
  const [extractionStatus, setExtractionStatus] = useState<
    "running" | "completed" | "ready"
  >("ready");
  const [isLaunching, setIsLaunching] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState<boolean>(false);  
  const isInitialMountRef = useRef(true);
  const hasShownCompletionToastRef = useRef(false);  
  const [isToday, setIsToday] = useState(false);

  useEffect(() => {
    const fetchLastExtractionTimestamp = async () => {
      const timestamp = await get.lastExtractionTimestamp();
      if (timestamp) {
        setLastExtractionTimestamp(timestamp);
      }
    };
    fetchLastExtractionTimestamp();
  }, []);

  useEffect(() => {
    if (lastExtractionTimestamp) {
      const date = new Date(lastExtractionTimestamp);
      const now = new Date();
      const isProcessToday = 
        date.getDate() === now.getDate() &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear();
      setIsToday(isProcessToday);
    } else {
      setIsToday(false);
    }
  }, [lastExtractionTimestamp]);

  const effectiveProcessRunning = extractionStatus === "running";
  
  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const progressData = await get.getExtractionProgress();
        if (progressData) {
          setDownloadProgress(progressData.download_progress);
          setExtractionProgress(progressData.extraction_progress);
          setEmbeddingsProgress(progressData.embeddings_progress);
          setTotal(progressData.total);
          setDownloaded(progressData.downloaded);
          setExtracted(progressData.extracted);
          setEmbedded(progressData.embedded)
        }
      } catch (error) {
        console.error("Error fetching extraction progress:", error);
      }
    };
    fetchProgress();
    const intervalId = setInterval(fetchProgress, UPDATE_EVERY * 1000);    
    return () => clearInterval(intervalId);
  }, [effectiveProcessRunning]);

  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (Math.round(embeddingsProgress) >= 100 && (!ALLOW_MULTIPLE_PER_DAY && isToday)) {
        setExtractionStatus("completed");
        // const timer = setTimeout(() => {
        //   setExtractionStatus("ready");
        // }, 5000);
        // return () => clearTimeout(timer);
      } else if (effectiveProcessRunning) {
        setExtractionStatus("running");
      } else {
        setExtractionStatus("ready");
      }
      return;
    }
    // if (Math.round(currentProgress) >= 100) {
    //   if (!ALLOW_MULTIPLE_PER_DAY && isToday) {
    //     if (extractionStatus === "running" && !hasShownCompletionToastRef.current) {
    //       toast.success(`Extraction completed`, {
    //         description: `Extraction has been successfully completed.`,
    //       });
    //       hasShownCompletionToastRef.current = true;
    //     }
    //     setExtractionStatus("completed");
    //     const timer = setTimeout(() => {
    //       setExtractionStatus("ready");
    //     }, 5000);
    //     return () => clearTimeout(timer);
    //   } else {
    //     setExtractionStatus("ready");
    //   }
    // } else 
    if (effectiveProcessRunning) {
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
  }, [embeddingsProgress]);

  const isButtonDisabled = isLaunching || ((!ALLOW_MULTIPLE_PER_DAY) && isToday);

  const handleButtonClick = () => {
    setShowConfirmDialog(true);
  };

  const handleLaunchProcess = async () => {
    setShowConfirmDialog(false);
    const loadingToastId = `extraction-loading`;
    setIsLaunching(true);
    toast.loading(`Launching extraction`, {
      id: loadingToastId,
      description: `Preparing to start extraction...`,
    });
    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      const response = await get.runExtractVideosAll();
      toast.dismiss(loadingToastId);
      await new Promise(resolve => setTimeout(resolve, 50));
      if (response && response.dispatched !== undefined && response.total !== undefined) {
        const successMessage = `Extraction launched successfully`;
        const descriptionMessage = `Dispatched ${response.dispatched.toLocaleString()} items with ${response.total - response.dispatched} errors.`;
        toast.success(successMessage, {
          description: descriptionMessage,
        });        
        setExtractionStatus("running");
      } else {
        toast.error(`Extraction launch failed`, {
          description: `Failed to start extraction. Please try again.`,
        });
        setIsLaunching(false);
      }
    } catch (error) {
      console.error(`Failed to launch extraction:`, error);      
      toast.dismiss(loadingToastId);
      await new Promise(resolve => setTimeout(resolve, 50));
      toast.error(`Extraction launch failed`, {
        description: `Failed to start extraction. Please try again.`,
      });
      setIsLaunching(false);
    }
  };

  const buttonText = {
    ready: `Launch extraction`,
    launching: "Launching extraction...",
    inProgress: "Processing extraction...",
    completed: "Completed",
    alreadyRun: `Already Run Today`
  };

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
  }, []);

  return (
    <div className="flex flex-col items-end gap-2">
      {/* Add the style tag to inject animations */}
      <style dangerouslySetInnerHTML={animationStyles} />
      
      <div className="flex items-center gap-3">
        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Extraction</DialogTitle>
              <DialogDescription className="text-sm pt-2">
                Are you sure you want to launch the extraction process?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex justify-between sm:justify-between gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowConfirmDialog(false)}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleLaunchProcess}
                className="bg-purple-500 hover:bg-pruple-600 text-white"
              >
                <Layers className="h-4 w-4" />
                Launch Extraction
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Button
          onClick={handleButtonClick}
          disabled={isButtonDisabled}
          className={`
            relative overflow-hidden group transition-all duration-300
            ${
              isLaunching
                ? "bg-purple-400 text-white"
                : extractionStatus === "running"
                ? "bg-green-500 hover:bg-green-600 text-white"
                : extractionStatus === "completed"
                ? "bg-purple-500 hover:bg-purple-600 text-white"
                : (!ALLOW_MULTIPLE_PER_DAY && isToday)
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
                  ? "animate-pulse"
                  : extractionStatus === "ready"
                  ? "animate-glow"
                  : ""
              }
            `}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent animate-shimmer"></div>
            </div>
          </div>
          <span className="relative flex items-center gap-2">
            <Layers className="h-4 w-4" />
            <span>
              {isLaunching
                ? buttonText.launching
                : extractionStatus === "running"
                ? buttonText.inProgress
                : (!ALLOW_MULTIPLE_PER_DAY && isToday) && extractionStatus === "completed"
                ? buttonText.completed
                : (!ALLOW_MULTIPLE_PER_DAY && isToday)
                ? buttonText.alreadyRun
                : buttonText.ready
              }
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
                          ? "border-green-500 text-green-600"
                          : "border-gray-300 text-gray-600"
                      }
                    `}
                  >
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        extractionStatus === "running"
                          ? "bg-yellow-500 animate-pulse"
                          : extractionStatus === "completed"
                          ? "bg-green-500"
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
                    <div className="space-y-2 pt-2">

                      <div className="flex justify-between text-xs">
                        <span>Total videos acquired:</span>
                        <span className="font-medium">{total.toLocaleString()}
                          <span className="font-normal"> videos</span>
                        </span>
                      </div>
                      <div className="border-b w-full border-gray-100" />
    
                      <div className="w-full">
                        <div className="flex justify-between text-xs">
                          <span>Videos downloaded &nbsp;
                            <span className="font-medium">
                              {downloadProgress.toFixed(2)}%
                            </span>
                          </span>
                          <span className="font-medium">{downloaded.toLocaleString()}
                            <span className="font-normal"> videos</span>
                          </span>
                        </div>
                        <Progress.Root
                          value={Math.min(downloadProgress, 100)}
                          className="mt-1 h-1 w-full bg-gray-300 overflow-hidden rounded"
                        >
                          <Progress.Indicator
                            className={`bg-purple-500 h-full ${
                              extractionStatus === "running"
                                ? "animate-pulse"
                                : extractionStatus === "completed"
                                ? "animate-none bg-green-500"
                                : ""
                            }`}
                            style={{
                              width: `${Math.min(downloadProgress, 100)}%`,
                              transition: "width 0.3s ease",
                            }}
                          />
                        </Progress.Root>
                      </div>

                      <div className="w-full">
                        <div className="flex justify-between text-xs">
                          <span>Videos downloaded &nbsp;
                            <span className="font-medium">
                              {downloadProgress.toFixed(2)}%
                            </span>
                          </span>
                          <span className="font-medium">{downloaded.toLocaleString()}
                            <span className="font-normal"> videos</span>
                          </span>
                        </div>
                        <Progress.Root
                          value={Math.min(downloadProgress, 100)}
                          className="mt-1 h-1 w-full bg-gray-300 overflow-hidden rounded"
                        >
                          <Progress.Indicator
                            className={`bg-purple-500 h-full ${
                              extractionStatus === "running"
                                ? "animate-pulse"
                                : extractionStatus === "completed"
                                ? "animate-none bg-green-500"
                                : ""
                            }`}
                            style={{
                              width: `${Math.min(downloadProgress, 100)}%`,
                              transition: "width 0.3s ease",
                            }}
                          />
                        </Progress.Root>
                      </div>

                      <div className="w-full">
                        <div className="flex justify-between text-xs">
                          <span>Frames extracted &nbsp;
                            <span className="font-medium">
                              {extractionProgress.toFixed(2)}%
                            </span>
                          </span>
                          <span className="font-medium">{extracted.toLocaleString()}
                            <span className="font-normal"> videos</span>
                          </span>
                        </div>
                        <Progress.Root
                          value={Math.min(extractionProgress, 100)}
                          className="mt-1 h-1 w-full bg-gray-300 overflow-hidden rounded"
                        >
                          <Progress.Indicator
                            className={`bg-violet-500 h-full ${
                              extractionStatus === "running"
                                ? "animate-pulse"
                                : extractionStatus === "completed"
                                ? "animate-none bg-green-500"
                                : ""
                            }`}
                            style={{
                              width: `${Math.min(extractionProgress, 100)}%`,
                              transition: "width 0.3s ease",
                            }}
                          />
                        </Progress.Root>
                      </div>
                      
                      <div className="w-full">
                        <div className="flex justify-between text-xs">
                          <span>Embeddings extracted &nbsp;
                            <span className="font-medium">
                              {embeddingsProgress.toFixed(2)}%
                            </span>
                          </span>
                          <span className="font-medium">{embedded.toLocaleString()}
                            <span className="font-normal"> videos</span>
                          </span>
                        </div>
                        <Progress.Root
                          value={Math.min(embeddingsProgress, 100)}
                          className="mt-1 h-1 w-full bg-gray-300 overflow-hidden rounded"
                        >
                          <Progress.Indicator
                            className={`bg-indigo-500 h-full ${
                              extractionStatus === "running"
                                ? "animate-pulse"
                                : extractionStatus === "completed"
                                ? "animate-none bg-green-500"
                                : ""
                            }`}
                            style={{
                              width: `${Math.min(embeddingsProgress, 100)}%`,
                              transition: "width 0.3s ease",
                            }}
                          />
                        </Progress.Root>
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
    </div>
  );
}
