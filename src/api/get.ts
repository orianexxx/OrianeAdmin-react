/* eslint-disable @typescript-eslint/no-explicit-any */
import type { AxiosInstance } from "axios";
import { apiCall } from "@/utils/api";
import type {
  OrianeUser,
  MatchedContent,
  AuthenticatedUser,
} from "@/types/database.types";

const apiGet = (
  apiClient: AxiosInstance,
  navigate?: (path: string) => void
) => {
  const orianeUsers = async (environment: string): Promise<any> => {
    const url = `/api/handles/list?environment=${encodeURIComponent(
      environment
    )}`;
    return await apiCall<OrianeUser[]>(apiClient, url, navigate);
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

  const fetchAllProtectedContent = async () => {
    try {
      const response = await apiClient.get("/api/content/protected/all");
      console.log("All protected content:", response);
      return response?.data || [];
    } catch (error) {
      console.error("Error fetching all protected content:", error);
    }
  };

  const getAllProtectedContentById = async (
    userId: string,
    searchTerm: string = "",
    offset: number = 0,
    limit: number = 10
  ): Promise<{ contents: any[]; total: number }> => {
    const response = await apiClient.get(`/api/content/protected`, {
      params: { userId, searchTerm, offset, limit },
    });
    return response.data;
  };

  const fetchAllWatchedContent = async () => {
    try {
      const response = await apiClient.get("/api/content/watched/all");
      console.log("All protected content:", response);
      return response?.data || [];
    } catch (error) {
      console.error("Error fetching all watched content:", error);
    }
  };

  const matchedContent = async (): Promise<MatchedContent[]> =>
    await apiCall<MatchedContent[]>(
      apiClient,
      `/api/content/matched`,
      navigate
    );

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

  return {
    orianeUsers,
    getUserMedias,
    getMediaLikers,
    instagramUsers,
    fetchAllProtectedContent,
    getMediaInfoByUrl,
    getMediaInfoById,
    getAllProtectedContentById,
    fetchAllWatchedContent,
    matchedContent,
    auth,
    runUserScraping,
    getMediaComments,
    getUserClips,
    orianeUser,
    runScheduleHandles,
  };
};

export default apiGet;
