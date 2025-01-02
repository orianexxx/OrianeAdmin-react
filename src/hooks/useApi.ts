import { useNavigate } from "react-router-dom";
import axios, { AxiosHeaders } from "axios";
import apiDelete from "@/api/delete";
import apiGet from "@/api/get";
import apiPatch from "@/api/patch";
import apiPost from "@/api/post";
import apiPut from "@/api/put";
import { normalizeUrl } from "@/lib/utils";
import { useEnvironment } from "@/context/EnvironmentContext";

const baseURL =
  import.meta.env.MODE === "development"
    ? "http://localhost:3000"
    : import.meta.env.VITE_API_URL || "No API URL set";

const useApi = () => {
  const { currentEnvironment } = useEnvironment();
  const navigate = useNavigate();

  const apiClient = axios.create({
    baseURL: `${normalizeUrl(baseURL)}`,
    timeout: 10000,
  });

  apiClient.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("access_token");
      if (!config.headers) {
        config.headers = new AxiosHeaders();
      }
      (config.headers as AxiosHeaders).set("Content-Type", "application/json");
      (config.headers as AxiosHeaders).set("Environment", currentEnvironment);
      if (token) {
        (config.headers as AxiosHeaders).set(
          "Authorization",
          `Bearer ${token}`
        );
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
        localStorage.removeItem("access_token");
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        navigate && navigate("/login");
      }
      return Promise.reject(error);
    }
  );

  const get = apiGet(apiClient, navigate);
  const post = apiPost(apiClient, navigate);
  const put = apiPut(apiClient, navigate);
  const patch = apiPatch(apiClient, navigate);
  const del = apiDelete(apiClient, navigate);

  return {
    get,
    post,
    put,
    patch,
    del,
  };
};

export default useApi;
