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
        check_frequency?: number;
        priority?: string;
        is_creator?: boolean;
        is_watched?: boolean;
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

  const toggleDeactivate = async (id: string): Promise<unknown> => {
    return await apiClient.patch(`/api/handles/deactivate`, {
      id,
    });
  };

  const toggleActivate = async (id: string): Promise<unknown> => {
    return await apiClient.patch(`/api/handles/activate`, {
      id,
    });
  };

  return {
    patchInstagramUser,
    patchWatchedContent,
    patchMatchedContent,
    toggleDeactivate,
    toggleActivate,
    patchOrianeUser,
  };
};

export default apiPatch;
