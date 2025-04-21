import { useState, useEffect } from "react";
import useApi from "@/hooks/useApi";
import { toast } from "sonner";
import { BaseContent } from "@/types/content.types";

interface UseContentDataProps {
  type: "monitored" | "watched";
  limit: number;
  onPaginationUpdate?: (total: number) => void;
  onFetchStart?: () => void;
  onFetchComplete?: () => void;
}

export const useContentData = ({
  type,
  limit,
  onPaginationUpdate,
  onFetchStart,
  onFetchComplete,
}: UseContentDataProps) => {
  const { get, post, put } = useApi();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<BaseContent[]>([]);
  const [count, setCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchContent = async (offset = 0) => {
    if (onFetchStart) onFetchStart();
    setLoading(true);

    try {
      const response = await get.fetchContent(type, offset, limit, searchTerm);
      if (!response || !response.data) {
        throw new Error("Invalid API response");
      }

      setData(response.data);
      setCount(response.total);
      setError("");

      if (onPaginationUpdate) {
        onPaginationUpdate(response.total);
      }

      return response.total;
    } catch (err) {
      console.error("Error fetching content:", err);
      setError("Failed to load content.");
      return 0;
    } finally {
      setLoading(false);
      if (onFetchComplete) onFetchComplete();
    }
  };

  const handleStatusToggle = async (content: BaseContent) => {
    try {
      const updatedStatus =
        content.status === "Active" ? "Not Active" : "Active";
      if (type === "monitored") {
        await put.updateProtectedContentStatusById(content.id, updatedStatus);
      } else {
        await put.updateWatchedContentStatusById(content.id, updatedStatus);
      }

      toast.success("Success", {
        description: `Content status changed to "${updatedStatus}" successfully.`,
      });

      fetchContent(0);
    } catch (error) {
      console.error("Error updating content status:", error);
      toast.error("Error", {
        description: "Failed to update content status. Please try again.",
      });
    }
  };

  const handleAddContent = async (url: string, username: string) => {
    setLoading(true);

    try {
      const response = await post.addMonitoredContent(url, username);

      if (response.success === false) {
        toast.error("Error", {
          description: response.message,
        });
      } else {
        toast.success("Successfully added new content", {
          description: response.message,
        });
        fetchContent(0);
      }
    } catch (error: unknown) {
      const apiError = error as { response?: { data?: { message?: string } } };
      if (apiError.response?.data?.message?.includes("already monitored")) {
        toast.error("Error", {
          description: `This content is already monitored by ${username}.`,
        });
      } else {
        toast.error("Error", {
          description:
            "Failed to add content. This user does not exist in Oriane database",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent(0);
  }, [type, searchTerm]);

  return {
    data,
    count,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    fetchContent,
    handleStatusToggle,
    handleAddContent,
  };
};
