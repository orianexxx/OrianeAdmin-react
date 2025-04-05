export interface FrameResult {
  similarity: number;
  watched_frame: number;
  monitored_frame: number;
  frame_number: number;
}

export interface AIResult {
  id: string;
  job_id: string;
  monitored_video: string;
  watched_video: string;
  monitored_username: string;
  watched_username: string;
  monitored_caption?: string;
  watched_caption?: string;
  monitored_monitored_by: string[];
  avg_similarity: number;
  max_similarity: number;
  frame_results: FrameResult[] | number[] | string;
  model: string;
  created_at: string;
}

export type TabType = "all" | "matches";
