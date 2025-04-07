import { useState, useEffect } from "react";
import useApi from "@/hooks/useApi";
import { toast } from "sonner";

interface UseHandlesRefreshProps {
  onRefreshComplete?: () => void;
}

export const useHandlesRefresh = ({
  onRefreshComplete,
}: UseHandlesRefreshProps = {}) => {
  const { get } = useApi();
  const [refreshStatus, setRefreshStatus] = useState<
    "ready" | "ongoing" | "completed"
  >("ready");
  const [refreshProgress, setRefreshProgress] = useState(0);

  useEffect(() => {
    const checkProgress = async () => {
      try {
        console.log("Checking progress...");
        const response = await get.handlesRefreshProgress();
        console.log("Progress response:", response);

        if (response && typeof response.progress === "number") {
          setRefreshProgress(response.progress);

          if (response.progress > 0 && response.progress < 100) {
            setRefreshStatus("ongoing");
          } else if (response.progress >= 100) {
            setRefreshStatus("completed");
            if (onRefreshComplete) onRefreshComplete();
          } else {
            setRefreshStatus("ready");
          }
        }
      } catch (error: any) {
        console.error("Error checking progress:", error);
        if (error?.response?.status !== 404) {
          setRefreshStatus("ready");
          setRefreshProgress(0);
        }
      }
    };

    // Check immediately
    checkProgress();

    // Then check every 5 seconds
    const interval = setInterval(checkProgress, 5000);

    return () => {
      clearInterval(interval);
    };
  }, [get, onRefreshComplete]);

  const handleRefreshAll = async () => {
    try {
      console.log("Starting refresh...");
      const response = await get.refreshAllHandles();
      console.log("Refresh response:", response);

      if (response && response.success) {
        setRefreshStatus("ongoing");
        toast.success("Success", {
          description: "Started refreshing all handles.",
        });
      } else {
        toast.error("Error", {
          description: response?.message || "Failed to start refresh.",
        });
      }
    } catch (error: any) {
      console.error("Error refreshing handles:", error);
      if (error?.response?.status !== 404) {
        toast.error("Error", {
          description: "Failed to refresh handles.",
        });
      }
    }
  };

  return {
    refreshStatus,
    refreshProgress,
    handleRefreshAll,
  };
};
