import { useState, useEffect } from "react";
import useApi from "@/hooks/useApi";
import { toast } from "sonner";

export const useContentUpdate = () => {
  const { get } = useApi();
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateProgress, setUpdateProgress] = useState<string>("0%");

  const isAcquisitionRunning = (progressValue: number): boolean =>
    progressValue > 0 && progressValue < 100;

  useEffect(() => {
    const checkUpdateProgress = async () => {
      try {
        const progressResponse = await get.contentUpdateProgress();
        console.log("Progress response:", progressResponse);

        const progressValue = progressResponse.progress;
        const progressWithPercent = progressValue.toFixed(2) + "%";
        setUpdateProgress(progressWithPercent);
        setIsUpdating(isAcquisitionRunning(progressValue));

        if (progressValue === 100) {
          console.log("Clearing interval - reached 100%");
          clearInterval(interval);
          setUpdateProgress("0%");
          setIsUpdating(false);
        }
      } catch (error) {
        console.error("Error checking update progress:", error);
      }
    };

    const interval: NodeJS.Timeout = setInterval(checkUpdateProgress, 5000);
    checkUpdateProgress();

    return () => {
      console.log("Cleaning up interval");
      if (interval) {
        clearInterval(interval);
      }
    };
  }, []);

  const handleContentUpdate = async () => {
    try {
      setIsUpdating(true);
      setUpdateProgress("0%");
      const response = await get.contentUpdate();

      if (response) {
        toast.info("Content update started", {});
      } else {
        toast.error("Error", {
          description: "Failed to start content update",
        });
        setIsUpdating(false);
      }
    } catch (error) {
      console.error("Error starting content update:", error);
      toast.error("Error", {
        description: "Failed to start content update",
      });
    }
  };

  return {
    isUpdating,
    updateProgress,
    handleContentUpdate,
  };
};
