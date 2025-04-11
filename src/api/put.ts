/* eslint-disable @typescript-eslint/no-explicit-any */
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

  const updateProtectedContent = async (
    id: string,
    content: any
  ): Promise<any> => {
    const response = await apiClient.put(
      `/api/content/protected/${id}`,
      content
    );
    return response.data;
  };

  const updateProtectedContentStatusById = async (
    id: string,
    status: string
  ): Promise<void> => {
    await apiClient.put(`/api/content/protected/status/by-id`, {
      id,
      status,
    });
  };

  const updateWatchedContentStatusById = async (
    id: string,
    status: string
  ): Promise<void> => {
    await apiClient.put(`/api/content/watched/status/by-id`, {
      id,
      status,
    });
  };

  const updateAiJobThreshold = async (id: string, threshold: number): Promise<boolean> =>
    await apiCall(apiClient, `/api/ai/jobs/${id}/update-threshold`, navigate, "PUT", {
      threshold,
    });

  return {
    updateInstagramUser,
    updateProtectedContent,
    updateWatchedContentStatusById,
    updateProtectedContentStatusById,
    updateAiJobThreshold,
  };
};

export default apiPut;
