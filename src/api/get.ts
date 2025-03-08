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

  const orianeUsersWithVideoCounts = async (
    type: "users" | "watched",
    offset = 0,
    limit = 500,
    searchTerm?: string,
  ): Promise<{
    data: { username: string; number_of_videos: number }[];
    total: number;
  }> => {
    const url = `/api/handles/get/usernames-with-video-counts`;
    const body = { user_type: type, offset, limit, search: searchTerm };
    return await apiCall(apiClient, url, navigate, 'POST', body);
  };
  
  const orianeUsersWithVideoCodes = async (
    type: "users" | "watched",
    offset = 0,
    limit = 500,
    searchTerm?: string,
  ): Promise<{
    data: { username: string; number_of_videos: number }[];
    total: number;
  }> => {
    const url = `/api/handles/get/usernames-with-video-codes`;
    const body = { user_type: type, offset, limit, search: searchTerm };
    return await apiCall(apiClient, url, navigate, 'POST', body);
  };
  
  const orianeUser = async (username: string): Promise<any> => {
    const url = `/api/handles/get?username=${encodeURIComponent(username)}`;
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

  const getMediaInfoById = async (mediaId: string): Promise<any> => {
    const url = `/api/tasks/hiker-api-client/media/info/by-id?id=${encodeURIComponent(
      mediaId
    )}`;

    return await apiCall(apiClient, url, navigate);
  };

  const fetchProtectedContent = async (
    offset = 0,
    limit = 25,
    searchTerm?: string
  ): Promise<{
    data: any[];
    total: number;
  }> => {
    let url = `/api/content/protected/all?offset=${offset}&limit=${limit}`;
    if (searchTerm?.trim()) {
      url += `&search=${encodeURIComponent(searchTerm.trim())}`;
    }

    return await apiCall(apiClient, url, navigate);
  };

  const fetchWatchedContent = async (
    offset = 0,
    limit = 25,
    searchTerm?: string
  ): Promise<{
    data: any[];
    total: number;
  }> => {
    let url = `/api/content/watched/all?offset=${offset}&limit=${limit}`;
    if (searchTerm?.trim()) {
      url += `&search=${encodeURIComponent(searchTerm.trim())}`;
    }

    return await apiCall(apiClient, url, navigate);
  };

  const getAllProtectedContentById = async (
    userId: string
  ): Promise<{ contents: any[]; total: number }> => {
    const response = await apiClient.get(`/api/content/protected`, {
      params: { userId },
    });
    return response.data;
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

  const getAllMatches = async (): Promise<any> => {
    return await apiCall(
      apiClient,
      `/api/content/matched/all`,
      undefined,
      "GET"
    );
  };

  const aiJobs = async (
    offset = 0,
    limit = 50,
    searchTerm?: string
  ): Promise<any> => {
    return await apiCall(
      apiClient,
      `/api/ai/jobs/all?offset=${offset}&limit=${limit}&search=${searchTerm}`,
      undefined,
      "GET"
    );
  }

  return {
    getAllMatches,
    orianeUsers,
    orianeUsersWithVideoCounts,
    orianeUsersWithVideoCodes,
    getUserMedias,
    getMediaLikers,
    instagramUsers,
    fetchProtectedContent,
    getMediaInfoByUrl,
    getMediaInfoById,
    getAllProtectedContentById,
    fetchWatchedContent,
    auth,
    runUserScraping,
    getMediaComments,
    getUserClips,
    orianeUser,
    runScheduleHandles,
    aiJobs,
  };
};

export default apiGet;
