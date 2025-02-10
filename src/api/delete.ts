import type { AxiosInstance } from "axios";
import { apiCall } from "@/utils/api";

const apiDelete = (
  apiClient: AxiosInstance,
  navigate?: (path: string) => void
) => {
  const logout = async () => {
    const { data } = await apiClient.delete("/api/auth/logout");
    return data;
  };
  const instaUsers = async (id: string) =>
    await apiCall(apiClient, `/api/users/instagram/${id}`, navigate, "DELETE");

  const deleteProtectedContent = async (id: string): Promise<void> => {
    await apiClient.delete(`/api/content/protected/${id}`);
  };

  return {
    logout,
    instaUsers,
    deleteProtectedContent,
  };
};

export default apiDelete;
