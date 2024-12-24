import type { AxiosInstance } from "axios";
import { apiCall } from "@/utils/api";

const apiPatch = (
  apiClient: AxiosInstance,
  navigate?: (path: string) => void
) => {
  const patchInstagramUser = async (id: string, data: object) =>
    await apiCall(
      apiClient,
      `/api/users/instagram/${id}`,
      navigate,
      "PATCH",
      data
    );

  const patchOrianeUser = async (
    _currentUsername: string,
    data: {
      currentUsername: string;
      updates: {
        username?: string;
        checkFrequency?: number;
        priority?: string;
        isCreator?: boolean;
      };
    }
  ) => {
    return await apiCall(
      apiClient,
      `/api/handles/update`,
      navigate,
      "PATCH",
      data
    );
  };

  const patchProtectedContent = async (id: string, data: object) =>
    await apiCall(
      apiClient,
      `/api/content/protected/${id}`,
      navigate,
      "PATCH",
      data
    );

  const patchWatchedContent = async (id: string, data: object) =>
    await apiCall(
      apiClient,
      `/api/content/watched/${id}`,
      navigate,
      "PATCH",
      data
    );

  const patchMatchedContent = async (id: string, data: object) =>
    await apiCall(
      apiClient,
      `/api/content/matched/${id}`,
      navigate,
      "PATCH",
      data
    );

  const toggleDeactivate = async (
    id: string,
    isDeactivated: boolean
  ): Promise<unknown> => {
    return await apiClient.patch(`/api/handles/deactivate`, {
      id,
      is_deactivated: isDeactivated,
    });
  };

  return {
    patchInstagramUser,
    patchProtectedContent,
    patchWatchedContent,
    patchMatchedContent,
    toggleDeactivate,
    patchOrianeUser,
  };
};

export default apiPatch;
