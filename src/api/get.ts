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
    console.log(url);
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
    searchTerm?: string
  ): Promise<{ data: any[]; total: number }> => {
    let url = `/api/ai/results/all?offset=${offset}&limit=${limit}`;

    if (searchTerm?.trim()) {
      url += `&search=${encodeURIComponent(searchTerm.trim())}`;
    }

    return await apiCall(apiClient, url, navigate);
  };

  const fetchAIMatches = async (
    offset = 0,
    limit = 25,
    searchTerm?: string
  ): Promise<{ data: any[]; total: number }> => {
    let url = `/api/ai/results/matches?offset=${offset}&limit=${limit}`;

    if (searchTerm?.trim()) {
      url += `&search=${encodeURIComponent(searchTerm.trim())}`;
    }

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

  const contentRefresh = async (): Promise<{
    success: boolean;
    message: string;
  }> => {
    return await apiCall(
      apiClient,
      `/api/content/refresh-content/all`,
      undefined,
      "GET"
    );
  };

  const contentRefreshProgress = async (): Promise<{
    progress: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/content/refresh-content/all/progress`,
      undefined,
      "GET"
    );
  };
  const contentUpdate = async (): Promise<{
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

  const videoCodesByUsername = async (
    type: "users" | "watched",
    offset = 0,
    limit = 500,
    searchTerm?: string
  ): Promise<{
    data: { username: string; number_of_videos: number }[];
    total: number;
  }> => {
    const queryParams = new URLSearchParams({
      user_type: type,
      offset: String(offset),
      limit: String(limit),
      ...(searchTerm && { search: searchTerm }),
    });
    const url = `/api/handles/video-codes-by-username?${String(queryParams)}`;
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

  const imageBufferByCode = async (id_code: string): Promise<any> => {
    return await apiCall(
      apiClient,
      `/api/content/get-image/url/${id_code}`,
      undefined,
      "GET"
    );
  };
  return {
    imageBufferByCode,
    refreshWatchedContentByUser,
    fetchAIResults,
    fetchAIMatches,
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
    videoCodesByUsername,
    allVideoCodes,
    aiJobs,
    contentRefresh,
    contentRefreshProgress,
    contentUpdate,
    contentUpdateProgress,
  };
};

export default apiGet;
