interface ApiFilter {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'ilike';
  value: string | number | boolean;
}

type AiJobState = 'STARTING' | 'PENDING' | 'DONE' | 'STOPPED';

interface AiJob {
  id: string;
  name: string;
  description: string | null;
  model: string;
  variant: string;
  params: JSON;
  monitored_videos: JSON;
  watched_videos: JSON;
  state: AiJobState;
  number_of_permutations: number;
  permutations_processed: number;
  created_at: Date;
  finished_at: Date | null;
  finished_in: string | null;
  gpu: boolean;
}
