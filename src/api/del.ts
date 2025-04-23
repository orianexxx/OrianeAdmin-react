import type { AxiosInstance } from "axios";
import { apiCall } from "@/utils/api";

const apiDel = (
  apiClient: AxiosInstance,
  navigate?: (path: string) => void
) => {
  const instaUsers = async (id: string) => {
    await apiCall(apiClient, `/api/users/instagram/${id}`, navigate, "DELETE");
  };

  const protectedContent = async (id: string): Promise<void> => {
    await apiCall(apiClient, `/api/content/protected/${id}`, navigate, "DELETE");
  };

  const contentById = async (id: string): Promise<void> => {
    await apiCall(apiClient, `/api/content/id/${id}`, navigate, "DELETE");
  };

  const contentByCode = async (code: string): Promise<void> => {
    await apiCall(apiClient, `/api/content/code/${code}`, navigate, "DELETE");
  };

  const aiJob = async (id: string): Promise<void> => {
    await apiCall(apiClient, `/api/ai/jobs/${id}`, navigate, "DELETE");
  };

  return {
    instaUsers,
    protectedContent,
    contentById,
    contentByCode,
    aiJob,
  };
};

export default apiDel;
