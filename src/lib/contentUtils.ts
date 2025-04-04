import { BaseContent } from "@/types/content.types";
import { InstagramContent } from "@/types/database.types";

export const formatNumber = (num: number): string => {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
};

export const mapApiResponseToContent = (
  response: InstagramContent[]
): BaseContent[] => {
  return response.map((item) => {
    // Log the incoming dates
    console.log("Mapping content dates:", {
      id: item.id,
      created_at: item.created_at,
      publish_date: item.publish_date,
    });

    const baseContent: BaseContent = {
      id: item.id,
      code: item.media_id,
      status: item.status,
      caption: item.caption || "",
      username: item.username,
      image_url: item.image_url,
      publish_date: item.publish_date,
      created_at: item.created_at,
      ig_play_count: item.ig_play_count || 0,
      comment_count: item.comment_count,
      reshare_count: item.reshare_count || 0,
      like_count: item.like_count,
      nbAlerts: 0, // This field might need to be updated based on your needs
      is_watched: item.is_watched,
      is_monitored: item.is_monitored,
      monitored_by: item.monitored_by ? [item.monitored_by] : [],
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
