/* eslint-disable @typescript-eslint/no-explicit-any */
import type { AxiosInstance } from "axios";
import { apiCall } from "@/utils/api";

const apiPost = (
  apiClient: AxiosInstance,
  navigate?: (path: string) => void
) => {
  const login = async (email: string, password: string): Promise<any> => {
    return await apiCall(apiClient, "/api/auth/login", undefined, "POST", {
      email,
      password,
    });
  };

  const signUp = async (email: string, password: string): Promise<any> => {
    return await apiCall(apiClient, "/api/auth/signup", undefined, "POST", {
      email,
      password,
    });
  };

  const forgotPassword = async (email: string): Promise<any> => {
    return await apiCall(apiClient, "/api/auth/recover", undefined, "POST", {
      email,
    });
  };

  const runUserScraping = async (
    username: string
  ): Promise<{ success: boolean; message: string }> => {
    return await apiCall(
      apiClient,
      "/api/handle-scheduler/run-user-processing",
      undefined,
      "POST",
      { username }
    );
  };

  const confirmEmail = async (email: string, code: string): Promise<any> => {
    return await apiCall(
      apiClient,
      "/api/auth/confirm-email",
      undefined,
      "POST",
      {
        email,
        code,
      }
    );
  };

  const confirmForgotPassword = async (
    email: string,
    code: string,
    newPassword: string
  ): Promise<any> => {
    return await apiCall(
      apiClient,
      "/api/auth/confirm-recover",
      undefined,
      "POST",
      {
        email,
        code,
        newPassword,
      }
    );
  };

  const uploadCSV = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return await apiClient.post("/api/handles/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      transformRequest: [
        (data, headers) => {
          if (headers && headers.common) {
            delete headers.common["Content-Type"];
          }
          return data;
        },
      ],
    });
  };

  const addUser = async (data: {
    username: string;
    priority: string;
    environment: string;
  }) => {
    return await apiCall(
      apiClient,
      `/api/handles/add-user`,
      undefined,
      "POST",
      data
    );
  };

  const addWatchedHandle = async (data: { username: string }) => {
    return await apiCall(
      apiClient,
      `/api/handles/add-watched`,
      undefined,
      "POST",
      data
    );
  };

  const instagramUsers = async (data: object) =>
    await apiCall(apiClient, "/api/users/instagram", navigate, "POST", data);

  const addMonitoredContent = async (
    url: string,
    username: string
  ): Promise<any> => {
    const response = await apiClient.post(
      `/api/content/add-monitored-content`,
      {
        url,
        username,
      }
    );
    return response.data;
  };

  const watchedContent = async (data: object) =>
    await apiCall(apiClient, "/api/content/watched", navigate, "POST", data);

  const aiJobs = async (body: AiJobPost): Promise<{ id: string }> => {
    return await apiCall(apiClient, "/api/ai-jobs", navigate, "POST", body);
  };

  const markAsMistakenMatch = async (
    id: string
  ): Promise<{ message: string; success: boolean }> => {
    return await apiCall(
      apiClient,
      `/api/ai-results/matches/mistake/${id}`,
      navigate,
      "POST"
    );
  };

  const startAiJob = async (
    monitored_video_code: string,
    model: string,
    useGpu: boolean = false
  ): Promise<{
    aiJob: AiJob;
    aiJobRun: AiJobRun;
  }> => {
    return await apiCall(
      apiClient,
      `/api/ai-jobs/${monitored_video_code}/${model}/${Number(
        useGpu
      )}/start-job`,
      undefined,
      "POST"
    );
  };

  const runAiJob = async (id: string): Promise<AiJobRun> => {
    return await apiCall(
      apiClient,
      `/api/ai-jobs/${id}/run-job`,
      undefined,
      "POST"
    );
  };

  const confirmRegistration = async (
    email: string,
    code: string
  ): Promise<any> => {
    return await apiCall(
      apiClient,
      "/api/auth/confirm-registration",
      undefined,
      "POST",
      { email, code }
    );
  };

  const runAcquisitionByUsername = async (
    username: string
  ): Promise<{ success: boolean; message: string }> => {
    return await apiCall(
      apiClient,
      `/api/acquisition/run-acquisition/${username}`,
      undefined,
      "POST"
    );
  };

  const runAcquistion = async (): Promise<{
    total: number;
    dispatched: number;
    success: boolean;
    message: string;
  }> => {
    return await apiCall(
      apiClient,
      `/api/acquisition/run-acquisition`,
      undefined,
      "POST"
    );
  };

  const runExtractVideosAll = async (): Promise<{
    message: string;
    total: number;
    dispatched: number;
  }> => {
    return await apiCall(
      apiClient,
      `/api/extraction/run/all`,
      undefined,
      "POST"
    );
  };

  const runExtractVideoByCode = async (shortcode: string): Promise<void> => {
    return await apiCall(
      apiClient,
      `/api/extraction/run/${shortcode}`,
      undefined,
      "POST"
    );
  };

  return {
    login,
    signUp,
    forgotPassword,
    runUserScraping,
    confirmEmail,
    confirmForgotPassword,
    instagramUsers,
    addMonitoredContent,
    watchedContent,
    addUser,
    uploadCSV,
    addWatchedHandle,
    aiJobs,
    markAsMistakenMatch,
    startAiJob,
    runAiJob,
    confirmRegistration,
    runAcquisitionByUsername,
    runAcquistion,
    runExtractVideosAll,
    runExtractVideoByCode,
  };
};

export default apiPost;
