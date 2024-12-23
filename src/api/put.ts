import type { AxiosInstance } from "axios";
import { apiCall } from "@/utils/api";

const apiPut = (
  apiClient: AxiosInstance,
  navigate?: (path: string) => void
) => {
  const updateInstagramUser = async (id: string, data: object) =>
    await apiCall(
      apiClient,
      `/api/users/instagram/${id}`,
      navigate,
      "PUT",
      data
    );

  const updateProtectedContent = async (id: string, data: object) =>
    await apiCall(
      apiClient,
      `/api/content/protected/${id}`,
      navigate,
      "PUT",
      data
    );

  const updateWatchedContent = async (id: string, data: object) =>
    await apiCall(
      apiClient,
      `/api/content/watched/${id}`,
      navigate,
      "PUT",
      data
    );

  return {
    updateInstagramUser,
    updateProtectedContent,
    updateWatchedContent,
  };
};

export default apiPut;
