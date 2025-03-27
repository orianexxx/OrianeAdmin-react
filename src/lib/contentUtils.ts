import { BaseContent } from "@/types/content.types";
import { ProtectedContent, WatchedContent } from "@/types/database.types";

export const formatNumber = (num: number): string => {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
};

export const mapApiResponseToContent = (
  response: ProtectedContent[] | WatchedContent[],
  source: "protected" | "watched"
): BaseContent[] => {
  return response.map((item) => {
    const baseContent: BaseContent = {
      id: item.id,
      code: item.media_id,
      status: item.status,
      caption: item.caption || "",
      username: item.username,
      image_url: item.thumbnail_url,
      publish_date: item.created_at,
      created_at: item.created_at,
      ig_play_count: item.ig_play_count || 0,
      comment_count: item.comment_count,
      reshare_count: item.reshare_count || 0,
      like_count: item.like_count,
      nbAlerts: item.alerts,
      is_watched: source === "watched",
      is_monitored: source === "protected",
      monitored_by:
        source === "protected"
          ? (item as ProtectedContent).protected_by || []
          : [],
    };
    return baseContent;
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
