/* eslint-disable @typescript-eslint/no-explicit-any */
import type { AxiosInstance } from "axios";
import { apiCall } from "@/utils/api";
import type {
  AuthenticatedUser,
  OrianeUser,
  ProtectedContent,
  WatchedContent,
} from "@/types/database.types";

const apiGet = (
  apiClient: AxiosInstance,
  navigate?: (path: string) => void
) => {
  const orianeUsers = async (
    environment: string,
    page = 1,
    limit = 50,
    search = "",
    type: "users" | "watched"
  ): Promise<{
    data: OrianeUser[];
    totalCount: number;
    totalPages: number;
  }> => {
    let url = `/api/handles/list?environment=${encodeURIComponent(
      environment
    )}&page=${page}&limit=${limit}&type=${type}`; // 🔹 Pasamos type en la query

    if (search.trim() !== "") {
      url += `&search=${encodeURIComponent(search.trim())}`;
    }

    return await apiCall(apiClient, url, navigate);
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
    page = 1,
    limit = 50,
    search = ""
  ): Promise<{
    data: ProtectedContent[];
    totalCount: number;
    totalPages: number;
  }> => {
    let url = `/api/content/protected/all?page=${page}&limit=${limit}`;
    if (search.trim() !== "") {
      url += `&search=${encodeURIComponent(search.trim())}`;
    }
    return await apiCall(apiClient, url, navigate);
  };

  const fetchWatchedContent = async (
    page = 1,
    limit = 50,
    search = ""
  ): Promise<{
    data: WatchedContent[];
    totalCount: number;
    totalPages: number;
  }> => {
    let url = `/api/content/watched/all?page=${page}&limit=${limit}`;
    if (search.trim() !== "") {
      url += `&search=${encodeURIComponent(search.trim())}`;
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

  const fetchCombinedContentPaginated = async (page = 1, limit = 50) => {
    try {
      const response = await apiClient.get(
        `/api/protected/content/combined?page=${page}&limit=${limit}`
      );
      console.log("Combined content:", response.data);
      // Se espera que response.data tenga { data, totalCount, totalPages }
      return response.data;
    } catch (error) {
      console.error("Error fetching combined content:", error);
      return { data: [], totalCount: 0, totalPages: 0 };
    }
  };

  return {
    getAllMatches,
    fetchCombinedContentPaginated,
    orianeUsers,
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
  };
};

export default apiGet;
