import { useNavigate } from "react-router-dom";
import axios, { AxiosHeaders } from "axios";
import apiGet from "@/api/get";
import apiPut from "@/api/put";
import apiPatch from "@/api/patch";
import apiPost from "@/api/post";
import apiDel from "@/api/del";
import { normalizeUrl } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth";

const baseURL = import.meta.env.VITE_API_URL || "No API URL set";



export const apiClient = axios.create({
  baseURL: normalizeUrl(baseURL),
  timeout: 1000000,
});

const initApiInterceptors = () => {
  apiClient.interceptors.request.use(
    (config) => {
      const { accessToken: token } = useAuthStore.getState();
      if (!config.headers) {
        config.headers = new AxiosHeaders();
      }
      (config.headers as AxiosHeaders).set("Content-Type", "application/json");
      if (token) {
        (config.headers as AxiosHeaders).set("Authorization", `Bearer ${token}`);
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        console.error("Unauthorized access - logging out");
        useAuthStore.getState().clearSession();
      }
      return Promise.reject(error);
    }
  );
};

const useApi = () => {
  const navigate = useNavigate();
  
  initApiInterceptors();

  const setAuthorization = (token: string) => {
    useAuthStore.getState().setAccessToken(token);
  };

  const get = apiGet(apiClient, navigate);
  const post = apiPost(apiClient, navigate);
  const put = apiPut(apiClient, navigate);
  const patch = apiPatch(apiClient, navigate);
  const del = apiDel(apiClient, navigate);

  return {
    setAuthorization,
    get,
    post,
    put,
    patch,
    del,
    runAcquistion: () =>
      apiClient.get<{ success: boolean; message: string }>(
        "/api/content/update"
      ),
    acquistionProgress: () =>
      apiClient.get<{ progress: number }>("/api/content/update/progress"),
  };
};

export default useApi;
