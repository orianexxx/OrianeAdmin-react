export interface OrianeUser {
  id: string;
  username: string;
  is_creator: boolean;
  is_watched: boolean;
  next_check_at: Date;
  check_frequency: number;
  priority: string;
  environment: string;
  last_cursor: string;
  last_checked: Date;
  is_deactivated: boolean;
  state_error: boolean;
  account_status: string;
  error_message: string;
}
export interface InstagramProfile {
  id: string;
  username: string;
  platform: string;
  is_verified: boolean;
  biography: string;
  profile_pic: string;
  followers_count: number;
  following_count: number;
  created_at: Date;
  updated_at: Date;
  engagement_rate: number;
  average_likes: number;
  average_comments: number;
  account_type: string;
  is_business_account: boolean;
  category: string;
  external_url: string;
  public_email: string;
  last_post_date: Date;
  account_ref: string;
  last_updated: Date;
  is_tracked: boolean;
  is_onboarded: boolean;
  full_name: string;
  is_private: boolean;
  media_count: number;
  oriane_user_id: string;
  user_id: string;
}

export interface ProtectedContent {
  id: string;
  user_id: number;
  username: string;
  url: string;
  caption: string | null;
  created_at: string;
  updated_at: string;
  engagement_rate: number;
  likes_count: number;
  comments_count: number;
  views_count: number;
  media_id: number;
  thumbnail_url: string;
  media_type: number;
  status: string;
}

export interface WatchedContent {
  id: string;
  user_id: number;
  username: string;
  url: string;
  caption: string | null;
  created_at: string;
  updated_at: string;
  engagement_rate: number;
  likes_count: number;
  comments_count: number;
  views_count: number;
  media_id: number;
  thumbnail_url: string;
  media_type: number;
  status: string;
}

export interface Comments {
  id: string;
  text: string;
  created_at: Date;
  media_id: number;
  user_id: number;
  username: string;
}

export interface MatchedContent {
  id: string;
  protected_content_id: string;
  watched_content_id: string;
  value_estimate: number;
  status: string;
  created_at: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
  updatedAt: string;
}
