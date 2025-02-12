export interface BaseContent {
  id: string;
  media_id: string;
  user_id: string;
  username: string;
  thumbnail_url: string;
  video_url: string;
  caption: string;
  created_at: string;
  updated_at: string;
  engagement_rate: number;
  like_count: number;
  comment_count: number;
  views_count: number;
  play_count: number;
  reshare_count: number;
  fb_play_count: number;
  ig_play_count: number;
  media_type: number;
  status: string;
  duration: number;
  alerts: number;
  protected_date?: string;
  protected_by?: string;
  watched_by?: string;
  watched_date?: string;
  owner?: string;
  source: "protected" | "watched";
}

export interface ContentTableProps {
  data: BaseContent[];
  loading: boolean;
  activeTab: "protected" | "watched";
  error?: string;
  toggleStatus: (contentId: string) => Promise<void>;
}

export interface AddContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  setUrl: (url: string) => void;
  username: string;
  setUsername: (username: string) => void;
  handleSubmit: () => void;
}
