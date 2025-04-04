export interface OrianeUser {
  id: string;
  username: string;
  is_creator: boolean;
  is_watched: boolean;
  check_frequency: number;

  priority: string;
  environment: string;

  next_check_at?: string;
  last_cursor?: string;
  last_checked?: string;

  is_deactivated: boolean;
  state_error: boolean;
  account_status: string;

  error_message?: string;
}

export interface InstagramProfile {
  id: string;
  username: string;
  platform: string;
  is_verified: boolean;

  biography?: string;
  profile_pic?: string;
  followers_count: number;
  following_count: number;

  created_at: string;
  updated_at: string;
  engagement_rate: number;

  average_likes: number;
  average_comments: number;

  account_type: string;
  is_business_account: boolean;

  category?: string;
  external_url?: string;
  public_email?: string;

  last_post_date?: string;
  account_ref?: string;
  last_updated: string;

  is_tracked: boolean;
  is_onboarded: boolean;

  full_name: string;
  is_private: boolean;
  media_count: number;

  oriane_user_id: string;
  user_id: string;
}

export interface WatchedContent {
  id: string;
  media_id: string;
  user_id: string;
  username: string;

  thumbnail_url: string;
  video_url: string;
  caption?: string;
  created_at: string;
  updated_at: string;
  alerts: number;

  engagement_rate: number;
  like_count: number;
  comment_count: number;
  views_count: number;
  play_count: number;
  reshare_count?: number;

  fb_play_count?: number;
  ig_play_count?: number;
  media_type: number;

  status: string;
  duration?: number;

  watched_date?: string;
  watched_by?: string;
  last_updated: string;

  location_pk?: string;
  location_name?: string;
  location_address?: string;
  location_city?: string;

  owner_pk?: string;
  owner_id?: string;
  owner_username?: string;
  owner_full_name?: string;
  owner_is_private?: boolean;
  owner_is_verified?: boolean;

  code: string;

  usertags?: string[];
  usertag_user_pk?: string;
  usertag_user_username?: string;
  usertag_user_full_name?: string;
  usertag_position_x?: number;
  usertag_position_y?: number;
  usertag_categories?: string[];

  original_width?: number;
  original_height?: number;
  video_type?: number;
  video_width?: number;
  video_height?: number;

  clips_original_sound_title?: string;
  clips_original_sound?: string;
  clips_duration_ms?: number;
  clips_audio_asset_id?: string;

  music_canonical_id?: string;
  music_audio_type?: string;
  music_is_explicit?: boolean;
  music_artist?: string;
  music_album?: string;

  mezql_token?: string;
  integrity_review_decision?: string;
  is_visual_reply_commenter_notice_enabled?: boolean;

  video_dash_manifest?: string;
  scrubber_spritesheet_info_candidates?: JSON;
  is_monitorized?: boolean;

  coauthor_producers?: {
    username: string;
    profileUrl: string;
  }[];
}

export interface ProtectedContent extends WatchedContent {
  protected_date?: string;
  protected_by?: string;
  is_watched?: boolean;
}
export interface Comments {
  id: string;
  text: string;
  created_at: Date;
  media_id: number;
  user_id: number;
  username: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InstagramContent {
  id: string;
  media_id: string;
  user_id: string;
  username: string;
  status: string;
  code: string;
  caption: string;
  created_at: string;
  publish_date: string;
  is_monitored: boolean;
  is_watched: boolean;
  ig_play_count: number;
  reshare_count: number;
  comment_count: number;
  like_count: number;
  video_url: string;
  is_extracted: boolean;
  is_removed: boolean;
  image_url: string;
  coauthor_producers: string;
  last_refreshed_at: string;
  updated_at: string;
  monitored_by: string;
  search_text: string;
}
