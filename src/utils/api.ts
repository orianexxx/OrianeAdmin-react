import type { AxiosInstance, AxiosResponse } from "axios";

export async function apiCall<T>(
  apiClient: AxiosInstance,
  endpoint: string,
  navigate?: (path: string) => void,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" = "GET",
  body?: object,
  config?: object
): Promise<T> {
  try {
    const response: AxiosResponse<T> = await (method === "GET"
      ? apiClient.get(endpoint, config)
      : method === "POST"
      ? apiClient.post(endpoint, body, config)
      : method === "PUT"
      ? apiClient.put(endpoint, body, config)
      : method === "PATCH"
      ? apiClient.patch(endpoint, body, config)
      : method === "DELETE"
      ? apiClient.delete(endpoint, config)
      : Promise.reject(new Error("Unsupported HTTP method")));

    return response.data;
  } catch (error) {
    if (navigate) {
      console.log("API call failed, but navigate was provided:", error);
    }
    throw error;
  }
}
