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

  const resetRefresh = () => {
    setRefreshStatus("ready");
    setRefreshProgress(0);
  };

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        console.log("Checking progress...");
        const response = await get.handlesRefreshProgress();
        console.log("Progress response:", response);

        if (response && typeof response.progress === "number") {
          setRefreshProgress(response.progress);

          if (response.progress >= 100) {
            setRefreshStatus("completed");
            if (onRefreshComplete) {
              onRefreshComplete();
            }
            // Reset after 5 seconds
            setTimeout(() => {
              resetRefresh();
            }, 5000);
          } else if (response.progress > 0) {
            setRefreshStatus("ongoing");
          } else {
            setRefreshStatus("ready");
          }
        }
      } catch (error: unknown) {
        console.error("Error checking progress:", error);
        const axiosError = error as { response?: { status?: number } };
        if (axiosError?.response?.status !== 404) {
          resetRefresh();
        }
      }
    }, 5000);

    return () => clearInterval(interval);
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
    } catch (error: unknown) {
      console.error("Error refreshing handles:", error);
      const axiosError = error as { response?: { status?: number } };
      if (axiosError?.response?.status !== 404) {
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
    resetRefresh,
  };
};
