interface ApiFilter {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'ilike';
  value: string | number | boolean;
}

type AiJobState = 'STARTING' | 'PROCESSING' | 'DONE' | 'STOPPED' | 'ERROR';

interface AiJob {
  id: string;
  created_at: Date;
  model: string;
  use_gpu: boolean;
  monitored_video: string;
  watched_videos: number;
  extracted_videos: number;
  current_extracted_videos: number;
  analyzed_videos: number;
  finished_at: Date | null;
  state: AiJobState;
  extract_frames_first: boolean;
}

type AiJobs = AiJob[];
type AiJobPost = Omit<AiJob, 'id' | 'created_at' | 'finished_at'>;
