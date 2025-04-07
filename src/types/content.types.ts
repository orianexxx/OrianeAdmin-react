export interface BaseContent {
  id: string;
  code: string;
  status: string;
  caption: string;
  username: string;
  image_url: string;
  publish_date: string;
  created_at: string;
  updated_at: string;
  ig_play_count: number;
  comment_count: number;
  reshare_count: number;
  like_count: number;
  nbAlerts: number;
  is_watched: boolean;
  is_monitored: boolean;
  monitored_by: string[] | string;
}

export interface ContentTableProps {
  data: BaseContent[];
  loading: boolean;
  activeTab: "monitored" | "watched";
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
