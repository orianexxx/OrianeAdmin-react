/* eslint-disable @typescript-eslint/no-explicit-any */
import type { AxiosInstance } from "axios";
import { apiCall } from "@/utils/api";
import type { AuthenticatedUser, OrianeUser } from "@/types/database.types";

const apiGet = (
  apiClient: AxiosInstance,
  navigate?: (path: string) => void
) => {
  const orianeUsers = async (
    environment: string,
    type: "users" | "watched",
    offset = 0,
    limit = 50,
    searchTerm?: string,
    filters?: ApiFilter[]
  ): Promise<{
    data: OrianeUser[];
    total: number;
  }> => {
    let url = `/api/handles/get?environment=${encodeURIComponent(
      environment
    )}&offset=${offset}&limit=${limit}&user_type=${type}`;
    if (searchTerm?.trim()) {
      url += `&search=${encodeURIComponent(searchTerm.trim())}`;
    }
    if (filters && filters.length > 0) {
      url += `&filters=${encodeURIComponent(JSON.stringify(filters))}`;
    }
    return await apiCall(apiClient, url, navigate);
  };

  const orianeUser = async (username: string): Promise<any> => {
    const url = `/api/handles/get/username?username=${encodeURIComponent(
      username
    )}`;
    return await apiCall(apiClient, url, navigate);
  };

  const instagramUsers = async (profileId?: string): Promise<any> => {
    const url = profileId
      ? `/api/users/instagram/${profileId}`
      : `/api/users/instagram`;
    return await apiCall(apiClient, url, navigate);
  };

  const getUserMedias = async (
    userId: string,
    pageId?: string
  ): Promise<any> => {
    const url = `/api/tasks/hiker-api-client/user/medias?user_id=${encodeURIComponent(
      userId
    )}${pageId ? `&page_id=${encodeURIComponent(pageId)}` : ""}`;
    return await apiCall(apiClient, url, navigate);
  };

  const getMediaComments = async (
    mediaId: string,
    pageId?: string
  ): Promise<any> => {
    const url = `/api/tasks/hiker-api-client/media/comments?id=${encodeURIComponent(
      mediaId
    )}${pageId ? `&page_id=${encodeURIComponent(pageId)}` : ""}`;
    return await apiCall(apiClient, url, navigate);
  };

  const getUserClips = async (
    userId: string,
    pageId?: string
  ): Promise<any> => {
    const url = `/api/tasks/hiker-api-client/user/clips?user_id=${encodeURIComponent(
      userId
    )}${pageId ? `&page_id=${encodeURIComponent(pageId)}` : ""}`;
    return await apiCall(apiClient, url, navigate);
  };

  const getMediaLikers = async (mediaId: string): Promise<any> => {
    const url = `/api/tasks/hiker-api-client/media/likers?id=${encodeURIComponent(
      mediaId
    )}`;
    return await apiCall(apiClient, url, navigate);
  };

  const getMediaInfoByUrl = async (url: string): Promise<any> => {
    const query = `/api/tasks/hiker-api-client/media/info/by-url?url=${encodeURIComponent(
      url
    )}`;
    return await apiCall(apiClient, query, navigate);
  };

  const getMediaInfoByCode = async (code: string): Promise<any> => {
    const query = `/api/tasks/hiker-api-client/media/info/by-code?code=${encodeURIComponent(
      code
    )}`;
    return await apiCall(apiClient, query, navigate);
  };

  const getMediaInfoById = async (mediaId: string): Promise<any> => {
    const url = `/api/tasks/hiker-api-client/media/info/by-id?id=${encodeURIComponent(
      mediaId
    )}`;
    return await apiCall(apiClient, url, navigate);
  };

  const fetchContent = async (
    type: "monitored" | "watched",
    offset = 0,
    limit = 50,
    searchTerm?: string
  ): Promise<{ data: any[]; total: number }> => {
    let url = `/api/content/all?offset=${offset}&limit=${limit}&content_type=${type}`;
    if (searchTerm?.trim()) {
      url += `&search=${encodeURIComponent(searchTerm.trim())}`;
    }
    return await apiCall(apiClient, url, navigate);
  };

  const fetchAIResults = async (
    offset = 0,
    limit = 25,
    order?: "asc" | "desc" | null,
    sortBy?: string,
    searchTerm?: string
  ): Promise<{ data: any[]; total: number }> => {
    let url = `/api/ai/results/all?offset=${offset}&limit=${limit}`;
    if (order) {
      url += `&order=${order}&sort_by=${sortBy || "created_at"}`;
    }
    if (searchTerm?.trim()) {
      url += `&search=${encodeURIComponent(searchTerm.trim())}`;
    }
    return await apiCall(apiClient, url, navigate);
  };

  const fetchAIMatches = async (
    offset = 0,
    limit = 25,
    order?: "asc" | "desc" | null,
    sortBy?: string,
    searchTerm?: string
  ): Promise<{ data: any[]; total: number }> => {
    let url = `/api/ai/results/matches?offset=${offset}&limit=${limit}`;
    if (order) {
      url += `&order=${order}&sort_by=${sortBy || "created_at"}`;
    }
    if (searchTerm?.trim()) {
      url += `&search=${encodeURIComponent(searchTerm.trim())}`;
    }
    return await apiCall(apiClient, url, navigate);
  };

  const getNumberOfMatches = async (
    jobId: string,
    threshold: number
  ): Promise<{ matches: number }> => {
    const url = `/api/ai/results/matches/number/${jobId}?threshold=${threshold}`;
    return await apiCall(apiClient, url, navigate);
  };

  const auth = async (): Promise<AuthenticatedUser> => {
    try {
      const response = await apiCall<AuthenticatedUser>(
        apiClient,
        `/api/auth/user`
      );
      return response;
    } catch (error) {
      console.error("Error fetching authenticated user:", error);
      throw error;
    }
  };

  const runUserScraping = async (
    username: string
  ): Promise<{ success: boolean; message: string }> => {
    return await apiCall(
      apiClient,
      `/api/handle-scheduler/run-user?username=${username}`,
      undefined,
      "GET"
    );
  };

  const contentUpdate = async (): Promise<{
    total: number;
    dispatched: number;
    success: boolean;
    message: string;
  }> => {
    return await apiCall(
      apiClient,
      `/api/content/run-update-watched-content/all`,
      undefined,
      "GET"
    );
  };

  const contentUpdateProgress = async (): Promise<{
    progress: number;
    fetched: number;
    total: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/content/run-update-watched-content/all/progress`,
      undefined,
      "GET"
    );
  };

  const runScheduleHandles = async (): Promise<{
    success: boolean;
    message: string;
  }> => {
    return await apiCall(
      apiClient,
      `/api/handle-scheduler/run-schedule`,
      undefined,
      "GET"
    );
  };

  const refreshWatchedContentByUser = async (
    username: string
  ): Promise<{ success: boolean; message: string }> => {
    return await apiCall(
      apiClient,
      `/api/content/run-update-watched-content/${username}`,
      undefined,
      "GET"
    );
  };

  const monitoredVideosByUsernamesOrCodes = async (
    offset = 0,
    limit = 500,
    searchTerm?: string
  ): Promise<{
    data: { username: string; number_of_videos: number }[];
    total: number;
  }> => {
    const queryParams = new URLSearchParams({
      offset: String(offset),
      limit: String(limit),
      ...(searchTerm && { search: searchTerm }),
    });
    const url = `/api/ai/jobs/monitored-videos-by-usernames-or-codes?${String(
      queryParams
    )}`;
    return await apiCall(apiClient, url, navigate, "GET");
  };

  const allVideoCodes = async (
    type: "users" | "watched"
  ): Promise<string[]> => {
    const url = `/api/handles/all-video-codes?user_type=${type}`;
    return await apiCall(apiClient, url, navigate, "GET");
  };

  const aiJobs = async (
    offset = 0,
    limit = 50,
    searchTerm?: string
  ): Promise<any> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs?offset=${offset}&limit=${limit}&search=${searchTerm}`,
      undefined,
      "GET"
    );
  };

  const watchedVideosStatsByShortcode = async (
    shortcode: string
  ): Promise<{
    published_at: Date;
    watched_videos: number;
    fetched: number;
    extracted: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs/watched-videos-stats/${shortcode}`,
      undefined,
      "GET"
    );
  };

  const verifyExtractionByCode = async (
    shortcode: string
  ): Promise<boolean> => {
    return await apiCall(
      apiClient,
      `/api/video-extraction/verify-extraction/${shortcode}`,
      undefined,
      "GET"
    );
  };

  const runExtractVideosByCode = async (shortcode: string): Promise<void> => {
    return await apiCall(
      apiClient,
      `/api/video-extraction/run-extraction/code/${shortcode}`,
      undefined,
      "GET"
    );
  };

  const getRunExtractVideosByCodeProgress = async (
    shortcode: string
  ): Promise<{
    progress: number;
    extracted: number;
    total: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/video-extraction/run-extraction/code/${shortcode}/progress`,
      undefined,
      "GET"
    );
  };

  const getRunExtractVideosByCodeState = async (
    shortcode: string
  ): Promise<{
    state: string;
  }> => {
    return await apiCall(
      apiClient,
      `/api/video-extraction/run-extraction/code/${shortcode}/state`,
      undefined,
      "GET"
    );
  };

  const runExtractVideosByPublishedDate = async (
    date: Date
  ): Promise<{
    total: number;
    dispatched: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/video-extraction/run-extraction/date/${date}`,
      undefined,
      "GET"
    );
  };

  const getRunExtractVideosByPublishedDateProgress = async (
    date: Date
  ): Promise<{ progress: number; extracted: number; total: number }> => {
    return await apiCall(
      apiClient,
      `/api/video-extraction/run-extraction/date/${date}/progress`,
      undefined,
      "GET"
    );
  };

  const runExtractVideosAll = async (): Promise<{
    message: string;
    total: number;
    dispatched: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/video-extraction/run-extraction/all`,
      undefined,
      "GET"
    );
  };

  const getRunExtractVideosAllProgress = async (): Promise<{
    total: number;
    extracted: number;
    progress: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/video-extraction/run-extraction/all/progress`,
      undefined,
      "GET"
    );
  };

  const getImageUrl = async (id_code: string): Promise<string> => {
    return await apiCall(
      apiClient,
      `/api/content/get-image/url/${id_code}`,
      undefined,
      "GET"
    );
  };

  const getPublishedDate = async (
    id: string
  ): Promise<{
    published_date: Date;
  }> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs/${id}/published-date`,
      undefined,
      "GET"
    );
  };

  const getJobAnalysisProgress = async (
    id: string
  ): Promise<{
    progress: number;
    analyzed: number;
    total: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs/${id}/progress`,
      undefined,
      "GET"
    );
  };

  const getJobTotalProcessedVideos = async (
    id: string
  ): Promise<{
    total: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs/${id}/total-processed-videos`,
      undefined,
      "GET"
    );
  };

  const runJobAnalysis = async (
    id: string
  ): Promise<{
    total: number;
    dispatched: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs/${id}/run-job`,
      undefined,
      "GET"
    );
  };

  const getPublishedDateByShortcode = async (
    shortcode: string
  ): Promise<Date> => {
    return await apiCall(
      apiClient,
      `/api/content/get-published-date/${shortcode}`,
      undefined,
      "GET"
    );
  };

  const aiJob = async (id: string): Promise<AiJob> => {
    return await apiCall(apiClient, `/api/ai/jobs/${id}`, undefined, "GET");
  };

  const aiJobByCode = async (code: string): Promise<AiJob> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs/code/${code}`,
      undefined,
      "GET"
    );
  };

  const aiJobState = async (id: string): Promise<{ state: string }> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs/${id}/state`,
      undefined,
      "GET"
    );
  };

  const getWatchedAndExtractedStats = async (
    publishDate: Date
  ): Promise<{
    watched_count: number;
    extracted_count: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/content/watched-extracted-stats?publish_date=${publishDate.toISOString()}`,
      undefined,
      "GET"
    );
  };

  const refreshContentByCode = async (
    code: string
  ): Promise<{ success: boolean; message: string }> => {
    return await apiCall(
      apiClient,
      `/api/content/refresh-content/${code}`,
      undefined,
      "GET"
    );
  };

  const refreshAllHandles = async (): Promise<{
    success: boolean;
    message: string;
  }> => {
    return await apiCall(
      apiClient,
      `/api/handle-scheduler/refresh-handles`,
      undefined,
      "GET"
    );
  };

  const handlesRefreshProgress = async (): Promise<{
    progress: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/handle-scheduler/refresh-progress`,
      undefined,
      "GET"
    );
  };

  const getVideosImage = async (
    code: string,
    frameNumber: number
  ): Promise<string> => {
    return await apiCall(
      apiClient,
      `/api/content/get-frames-image/${code}/${frameNumber}`,
      undefined,
      "GET"
    );
  };

  const getExtractionState = async (
    code: string
  ): Promise<{
    state: string;
  }> => {
    return await apiCall(
      apiClient,
      `/api/video-extraction/extraction/${code}/state`,
      undefined,
      "GET"
    );
  };

  const getExtractionProgress = async (
    code: string
  ): Promise<{ total: number; extracted: number; progress: number }> => {
    return await apiCall(
      apiClient,
      `/api/video-extraction/extraction/${code}/progress-in-memory`,
      undefined,
      "GET"
    );
  };

  const getAnalysisState = async (
    jobId: string
  ): Promise<{
    state: string;
  }> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs/${jobId}/state`,
      undefined,
      "GET"
    );
  };

  const getAnalysisProgress = async (
    jobId: string
  ): Promise<{ total: number; analyzed: number; progress: number }> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs/${jobId}/progress-in-memory`,
      undefined,
      "GET"
    );
  };

  const getAiJobThresholds = async (): Promise<Record<string, number>> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs/all-thresholds`,
      undefined,
      "GET"
    );
  };

  const getAiJobThreshold = async (jobId: string): Promise<number> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs/${jobId}/threshold`,
      undefined,
      "GET"
    );
  };

  const runAiJob = async (monitored_video_code: string, model: string): Promise<{ message: string }> => {
    return await apiCall(apiClient, `/api/ai/jobs/${monitored_video_code}/${model}/run-job`, undefined, "GET");
  };

  const lastAcquisitionTimestamp = async (): Promise<string> => {
    return await apiCall(apiClient, `/api/content/last-acquisition-timestamp`, undefined, "GET");
  };

  const lastExtractionTimestamp = async (): Promise<string> => {
    return await apiCall(apiClient, `/api/video-extraction/last-extraction-timestamp`, undefined, "GET");
  };

  return {
    handlesRefreshProgress,
    refreshAllHandles,
    refreshWatchedContentByUser,
    refreshContentByCode,
    fetchAIResults,
    fetchAIMatches,
    getNumberOfMatches,
    orianeUsers,
    getUserMedias,
    getMediaLikers,
    getMediaInfoByCode,
    instagramUsers,
    getMediaInfoByUrl,
    getMediaInfoById,
    fetchContent,
    auth,
    runUserScraping,
    getMediaComments,
    getUserClips,
    orianeUser,
    runScheduleHandles,
    monitoredVideosByUsernamesOrCodes,
    allVideoCodes,
    aiJobs,
    contentUpdate,
    contentUpdateProgress,
    watchedVideosStatsByShortcode,
    verifyExtractionByCode,
    runExtractVideosByCode,
    getRunExtractVideosByCodeProgress,
    getRunExtractVideosByCodeState,
    runExtractVideosByPublishedDate,
    getRunExtractVideosByPublishedDateProgress,
    runExtractVideosAll,
    getRunExtractVideosAllProgress,
    getImageUrl,
    getPublishedDate,
    getJobAnalysisProgress,
    getJobTotalProcessedVideos,
    runJobAnalysis,
    getPublishedDateByShortcode,
    aiJob,
    aiJobByCode,
    aiJobState,
    getWatchedAndExtractedStats,
    getVideosImage,
    getExtractionState,
    getExtractionProgress,
    getAnalysisState,
    getAnalysisProgress,
    getAiJobThresholds,
    getAiJobThreshold,
    runAiJob,
    lastAcquisitionTimestamp,
    lastExtractionTimestamp
  };
};

export default apiGet;
