import { useState } from "react";
import useApi from "@/hooks/useApi";
import { toast } from "sonner";

export const useContentRefresh = (onRefreshComplete: () => void) => {
  const { get, post } = useApi();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshProgress, setRefreshProgress] = useState<string>("");

  const handleContentRefresh = async () => {
    try {
      setIsRefreshing(true);
      const response = await post.runAcquistion();

      if (response.success) {
        toast.success("Content refresh started", {
          description: response.message,
        });

        const progressInterval = setInterval(async () => {
          try {
            const progressResponse = await get.acquistionProgress();
            if (progressResponse) {
              const progressValue = progressResponse.progress;
              const progressWithPercent = progressValue.toFixed(2) + "%";
              setRefreshProgress(progressWithPercent);

              if (progressValue >= 100) {
                clearInterval(progressInterval);
                setIsRefreshing(false);
                setRefreshProgress("");
                onRefreshComplete();
              }
            }
          } catch (error) {
            console.error("Error checking refresh progress:", error);
          }
        }, 2000);
      } else {
        toast.error("Error", {
          description: response.message,
        });
        setIsRefreshing(false);
      }
    } catch (error) {
      console.error("Error starting content refresh:", error);
      toast.error("Error", {
        description: "Failed to start content refresh",
      });
      setIsRefreshing(false);
    }
  };

  return {
    isRefreshing,
    refreshProgress,
    handleContentRefresh,
  };
};
