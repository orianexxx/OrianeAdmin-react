export interface BaseContent {
  id: string;
  code: string;
  status: string;
  caption: string;
  username: string;
  imageUrl: string;
  publishDate: string;
  createdAt: string;
  updatedAt: string;
  igPlayCount: number;
  commentCount: number;
  reshareCount: number;
  likeCount: number;
  nbAlerts: number;
  isWatched: boolean;
  isMonitored: boolean;
  monitoredBy: string[] | string;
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
