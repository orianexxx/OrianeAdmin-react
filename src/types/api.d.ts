interface ApiFilter {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'ilike';
  value: string | number | boolean;
}

type AiJobState = 'STARTING' | 'PROCESSING' | 'FINISHED' | 'STOPPED' | 'ERROR';

interface isAuditable {
  created_at: Date;
  updated_at: Date;
  is_removed?: boolean; /* Logical deletion (optional) */
}

interface AiJob extends isAuditable{
  id: string;
  state: AiJobState;
  model: string;
  use_gpu: boolean;
  monitored_video: string;
  published_date: Date;
  threshold: number;
  start_videos: number[];
  end_videos: number[];
  start_dates: Date[];
  end_dates: Date[];
  cost_estimations: number[];
}

type AiJobs = AiJob[];
type AiJobPost = Omit<AiJob, 'id' | 'created_at' | 'updated_at'>;
