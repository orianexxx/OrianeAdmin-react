import type { AxiosInstance } from "axios";
import { apiCall } from "@/utils/api";
import type {
  OrianeUser,
  InstagramProfile,
  ProtectedContent,
  WatchedContent,
  MatchedContent,
  AuthenticatedUser,
} from "@/types/database.types";
import { ITEMS_PER_PAGE } from "@/constants";

const apiGet = (
  apiClient: AxiosInstance,
  navigate?: (path: string) => void
) => {
  const orianeUsers = async (
    environment: string = "prod"
  ): Promise<OrianeUser[]> => {
    const url = `/api/handles/list?environment=${encodeURIComponent(
      environment
    )}`;
    return await apiCall<OrianeUser[]>(apiClient, url, navigate);
  };

  const instagramUsers = async (
    profileId?: string
  ): Promise<InstagramProfile | InstagramProfile[]> => {
    const url = profileId
      ? `/api/users/instagram/${profileId}`
      : `/api/users/instagram`;
    return await apiCall<InstagramProfile | InstagramProfile[]>(
      apiClient,
      url,
      navigate
    );
  };

  const protectedContent = async (
    searchTerm: string = "",
    offset: number = 0,
    limit: number = ITEMS_PER_PAGE
  ): Promise<ProtectedContent[]> => {
    const response = await apiClient.get(`/api/content/protected`, {
      params: { searchTerm, offset, limit },
    });
    return response.data;
  };

  const watchedContent = async (): Promise<WatchedContent[]> =>
    await apiCall<WatchedContent[]>(
      apiClient,
      `/api/content/watched`,
      navigate
    );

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
      `/handle-scheduler/run-user?username=${username}`,
      undefined,
      "GET"
    );
  };

  return {
    orianeUsers,
    instagramUsers,
    protectedContent,
    watchedContent,
    matchedContent,
    auth,
    runUserScraping,
  };
};

export default apiGet;
