import { useState, useEffect } from "react";
import useApi from "@/hooks/useApi";
import { BaseContent } from "@/types/content.types";
import { ProtectedContent, WatchedContent } from "@/types/database.types";

export function useContent(
  activeTab: "protected" | "watched",
  searchTerm: string
) {
  const { get, put } = useApi();
  const [data, setData] = useState<BaseContent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      setError("");

      try {
        const response: ProtectedContent[] | WatchedContent[] =
          activeTab === "protected"
            ? await get.fetchAllProtectedContent()
            : await get.fetchAllWatchedContent();

        const fetchedData: BaseContent[] = response.map((item) => {
          const isProtected = "protected_by" in item;
          return {
            id: item.id,
            media_id: item.media_id,
            user_id: item.user_id,
            username: item.username,
            thumbnail_url: item.thumbnail_url,
            alerts: item.alerts,
            video_url: item.video_url,
            caption: item.caption || "",
            created_at: item.created_at,
            updated_at: item.updated_at,
            engagement_rate: item.engagement_rate,
            like_count: item.like_count,
            comment_count: item.comment_count,
            views_count: item.views_count,
            play_count: item.play_count,
            reshare_count: item.reshare_count || 0,
            fb_play_count: item.fb_play_count || 0,
            ig_play_count: item.ig_play_count || 0,
            media_type: item.media_type,
            status: item.status,
            duration: item.duration || 0,
            protected_date: isProtected
              ? (item as ProtectedContent).protected_date
              : undefined,
            watched_date: !isProtected
              ? (item as WatchedContent).watched_date
              : undefined,
            owner: isProtected
              ? (item as ProtectedContent).protected_by
              : (item as WatchedContent).watched_by || "",
            source: activeTab,
          };
        });

        setData(fetchedData);
      } catch (err) {
        console.error("Error fetching content:", err);
        setError("Failed to load content.");
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [activeTab, searchTerm]);

  const toggleStatus = async (contentId: string) => {
    try {
      setLoading(true);
      const content = data.find((item) => item.id === contentId);
      if (!content) return;

      const updatedStatus =
        content.status === "Active" ? "Not Active" : "Active";

      if (activeTab === "protected") {
        await put.updateProtectedContentStatusById(contentId, updatedStatus);
      } else {
        await put.updateWatchedContentStatusById(contentId, updatedStatus);
      }

      setData((prevData) =>
        prevData.map((item) =>
          item.id === contentId ? { ...item, status: updatedStatus } : item
        )
      );
    } catch (err) {
      console.error("Error updating content status:", err);
      setError("Failed to update content status.");
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, toggleStatus };
}
