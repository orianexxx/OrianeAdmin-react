/* eslint-disable @typescript-eslint/no-explicit-any */
import type { AxiosInstance } from "axios";
import { apiCall } from "@/utils/api";

const apiPost = (
  apiClient: AxiosInstance,
  navigate?: (path: string) => void
) => {
  const login = async (email: string, password: string): Promise<any> => {
    return await apiCall(apiClient, "/api/auth/login", undefined, "POST", {
      email,
      password,
    });
  };

  const signUp = async (email: string, password: string): Promise<any> => {
    return await apiCall(apiClient, "/api/auth/signup", undefined, "POST", {
      email,
      password,
    });
  };

  const forgotPassword = async (email: string): Promise<any> => {
    return await apiCall(apiClient, "/api/auth/recover", undefined, "POST", {
      email,
    });
  };

  const addHandle = async (data: {
    username: string;
    check_frequency: number;
    priority: string;
    environment: string;
    is_creator: boolean;
    is_watched: boolean;
    is_deactivated: boolean;
  }) => {
    return await apiCall(
      apiClient,
      `/api/handles/add`,
      undefined,
      "POST",
      data
    );
  };

  const instagramUsers = async (data: object) =>
    await apiCall(apiClient, "/api/users/instagram", navigate, "POST", data);

  const createProtectedContent = async (
    url: string,
    username: string
  ): Promise<any> => {
    const response = await apiClient.post(`/api/content/protected`, {
      url,
      username,
    });
    return response.data;
  };

  const watchedContent = async (data: object) =>
    await apiCall(apiClient, "/api/content/watched", navigate, "POST", data);

  return {
    login,
    signUp,
    forgotPassword,
    instagramUsers,
    createProtectedContent,
    watchedContent,
    addHandle,
  };
};

export default apiPost;
