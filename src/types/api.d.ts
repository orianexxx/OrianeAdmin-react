interface ApiFilter {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'ilike';
  value: string | number | boolean;
}

interface isAuditable {
  createdAt: Date;
  updatedAt?: Date;
  isRemoved?: boolean; // Logical deletion (optional)
}

/*** ai-jobs controller interfaces ***/

type AiJobState = 'STARTING' | 'RUNNING' | 'FINISHED' | 'FAILED' | 'COMPLETED' | 'SUCCESS' | 'DONE';

interface AiJob {
  id: string;
  createdAt: Date;
  model: string;
  useGpu: boolean;
  monitoredVideo: string;
  publishedDate: Date;
  threshold: number;
}
type AiJobs = AiJob[];
type AiJobPost = Omit<AiJob, 'id' | 'created_at'>;

interface AiJobRun {
  id: string;
  createdAt: Date;
  jobId: string;
  comparisonsToProcess: number;
  comparisonsProcessed: number;
  comparisonsFailed: number;
  warningsCount: number;
  lastVideoCode: string | null;
  lastPublishedDate: Date | null;
  startedAt: Date | null;
  finishedAt: Date | null;
  state: AiJobState;
  estimatedCost: number;
}
type AiJobRuns = { data: AiJobRun[], totalInJob: number };
type AiJobRunPost = Omit<AiJobRun, 'id' | 'createdAt'>;


interface AiError {
  id: string;
  createdAt: Date;
  jobId: string;
  jobRunId: string;
  watchedVideo: string; // shortcode
  errorMessage: string;
}
type AiErrors = AiError[];
type AiErrorPost = Omit<AiError, 'id' | 'createdAt'>;

interface AiResult {
  id: string;
  createdAt: Date;
  jobId: string;
  jobRunId: string;
  model: string;
  monitoredVideo: string; // shortcode
  watchedVideo: string; // shortcode
  similarity: number; // 0-1 model similarity score
  avgSimilarity: number; // 0-1 frames similarity average
  stdSimilarity: number; // 0-1 frames similarity standard deviation
  maxSimilarity: number; // 0-1 frames similarity max
  frameResults: JSON[]; // array of JSON objects with frame_number and similarity score
  processedInSecs: number; // time taken to process the video
}

type AiResults = AiResult[];
type AiResultPost = Omit<AiResult, 'id' | 'createdAt'>;

