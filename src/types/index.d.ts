/* eslint-disable @typescript-eslint/no-explicit-any */
interface SidebarContextProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  animate: boolean;
}

interface Links {
  label: string;
  href: string;
  icon: React.JSX.Element | React.ReactNode;
}

interface ChartData {
  month: string;
  value: number;
  percentageChange?: number;
}

interface Creator {
  username: string;
  profileUrl: string;
}

interface ContentItem {
  id: string;
  thumbnail: string;
  caption: string;
  engagement: {
    views: number;
    comments: number;
    shares: number;
    likes: number;
  };
  igCreatedDate: string;
  creator: string;
  creators: Creator[];
  protectedBy: string;
  nbAlerts: number;
  createdDate: string;
  status: string;
  media_id: string;
  media_type: number;
  created_at?: string;
  updated_at?: string;
  protected_date?: string;
  protected_by: string;
  code?: string;
  user_id?: string;
  username?: string;
  owner_pk?: string;
  owner_username?: string;
  owner_full_name?: string;
  owner_is_private?: boolean;
  owner_is_verified?: boolean;
  engagement_rate?: number;
  like_count?: number;
  comment_count?: number;
  views_count?: number;
  play_count?: number;
  ig_play_count?: number;
  fb_play_count?: number;
  share_count?: number;
  thumbnail_url?: string;
  video_url?: string;
  duration?: number;
  video_type?: string;
  video_width?: number;
  video_height?: number;
  video_dash_manifest?: string;
  scrubber_spritesheet_info_candidates?: any;
  location_pk?: string;
  location_name?: string;
  location_address?: string;
  location_city?: string;
  usertags?: Array<{
    user: {
      pk: string;
      username: string;
      full_name: string;
    };
    position: {
      x: number;
      y: number;
    };
    categories: string[];
  }>;
  music_canonical_id?: string;
  music_audio_type?: string;
  music_is_explicit?: boolean;
  music_artist?: string;
  music_album?: string;
  clips_original_sound?: string;
  clips_duration_ms?: number;
  clips_audio_asset_id?: string;
  mezql_token?: string;
  integrity_review_decision?: string;
  is_visual_reply_commenter_notice_enabled?: boolean;
}

type MetricType = "detected-value" | "alerts-accuracy" | "creators";

interface MetricConfig {
  label: string;
  color: string;
  formatValue: (value: number) => string;
  data: ChartData[];
}

interface AnalysisProgressProps {
  status: "pending" | "complete";
  progress: number;
}

interface DownloadCSVButtonProps {
  headers: string[];
  rows: (string | number)[][];
  fileName?: string;
}

interface Creator {
  id: string;
  username: string;
  fullname: string;
  followers: number;
  following: number;
  mediaCount: number;
  contentCount: number;
  alerts: number;
  createdDate: string;
  status: string;
}

interface CustomBarProps {
  fill: string;
  x: number;
  y: number;
  width: number;
  height: number;
  index: number;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

type Content = {
  id: string;
  thumbnail: string;
  caption: string;
  engagement: {
    views: number;
    comments: number;
    shares: number;
    likes: number;
  };
  createdAt: string;
  creator: string;
  status: string;
};

interface NavItem {
  label: string;
  href: string;
  visible: boolean;
  protected: boolean;
  component: React.FC;
  bottom?: boolean;
  icon: React.ReactNode | null;
}

type LoginResponse = {
  access_token: string;
  user: {
    id: string;
    email: string;
  };
};

interface AuthContextType {
  token: string | null;
  setToken: (token: string | null) => void;
}
