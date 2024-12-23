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

  return {
    logout,
    instaUsers,
  };
};

export default apiDelete;
