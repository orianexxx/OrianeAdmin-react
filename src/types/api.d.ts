interface ApiFilter {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'ilike';
  value: string | number | boolean;
}

interface isAuditable {
  created_at: Date;
  updated_at?: Date;
  is_removed?: boolean; // Logical deletion (optional)
}

/*** ai-jobs controller interfaces ***/

type AiJobState = 'STARTING' | 'RUNNING' | 'FINISHED' | 'FAILED' | 'COMPLETED' | 'SUCCESS' | 'DONE';

interface AiJob {
  id: string;
  created_at: Date;
  model: string;
  use_gpu: boolean;
  monitored_video: string;
  published_date: Date;
  threshold: number;
}
type AiJobs = AiJob[];
type AiJobPost = Omit<AiJob, 'id' | 'created_at'>;

interface AiJobRun {
  id: string;
  created_at: Date;
  job_id: string;
  comparisons_to_process: number;
  comparisons_processed: number;
  comparisons_failed: number;
  warnings_count: number;
  last_video_code: string | null;
  last_published_date: Date | null;
  started_at: Date | null;
  finished_at: Date | null;
  state: AiJobState;
  estimated_cost: number;
}
type AiJobRuns = AiJobRun[];
type AiJobRunPost = Omit<AiJobRun, 'id' | 'created_at'>;


interface AiError {
  id: string;
  created_at: Date;
  job_id: string;
  job_run_id: string;
  watched_video: string; // shortcode
  error_message: string;
}
type AiErrors = AiError[];
type AiErrorPost = Omit<AiError, 'id' | 'created_at'>;

interface AiResult {
  id: string;
  created_at: Date;
  job_id: string;
  job_run_id: string;
  model: string;
  monitored_video: string; // shortcode
  watched_video: string; // shortcode
  similarity: number; // 0-1 model similarity score
  avg_similarity: number; // 0-1 frames similarity average
  std_similarity: number; // 0-1 frames similarity standard deviation
  max_similarity: number; // 0-1 frames similarity max
  frame_results: JSON[]; // array of JSON objects with frame_number and similarity score
  processed_in_secs: number; // time taken to process the video
}

type AiResults = AiResult[];
type AiResultPost = Omit<AiResult, 'id' | 'created_at'>;

