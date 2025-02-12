import { BaseContent } from "@/types/content.types";
import { ProtectedContent, WatchedContent } from "@/types/database.types";

export const formatNumber = (num: number): string => {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
};

export const mapApiResponseToContent = (
  response: ProtectedContent[] | WatchedContent[],
  source: "protected" | "watched"
): BaseContent[] => {
  return response.map((item) => {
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
      source,
    };
  });
};

export const filterContent = (
  data: BaseContent[],
  searchTerm: string
): BaseContent[] => {
  if (!searchTerm.trim()) return data;

  return data.filter(
    (item) =>
      item.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.caption.toLowerCase().includes(searchTerm.toLowerCase())
  );
};

export const paginateData = (
  data: BaseContent[],
  currentPage: number,
  rowsPerPage: number
): BaseContent[] => {
  return data.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
};
