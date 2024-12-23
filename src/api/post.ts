import type { AxiosInstance } from "axios";
import { apiCall } from "@/utils/api";

const apiPost = (
  apiClient: AxiosInstance,
  navigate?: (path: string) => void
) => {
  const login = async (
    email: string,
    password: string
  ): Promise<LoginResponse> => {
    return await apiCall(apiClient, "/api/auth/login", undefined, "POST", {
      email,
      password,
    });
  };

  const addHandle = async (data: {
    username: string;
    check_frequency: number;
    priority: string;
    environment: string;
    is_creator: boolean;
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

  const protectedContent = async (data: object) =>
    await apiCall(apiClient, "/api/content/protected", navigate, "POST", data);

  const watchedContent = async (data: object) =>
    await apiCall(apiClient, "/api/content/watched", navigate, "POST", data);

  return {
    login,
    instagramUsers,
    protectedContent,
    watchedContent,
    addHandle,
  };
};

export default apiPost;
