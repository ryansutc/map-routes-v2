import createClient from "openapi-fetch";
import type { paths } from "@/api/generated/schema";
import { API_TIMEOUT, BACKEND_DOMAIN } from "@/utils/environment";

export function createFetchWithTimeout(timeout: number): typeof fetch {
  return async (input, init) => {
    const timeoutSignal = AbortSignal.timeout(timeout);
    const signal = init?.signal
      ? AbortSignal.any([init.signal, timeoutSignal])
      : timeoutSignal;

    try {
      const response = await fetch(input, { ...init, signal });
      if (!response.ok) {
        console.error("[API Error]", response);
      }
      return response;
    } catch (error) {
      console.error("[API Error]", error);
      throw error;
    }
  };
}

export function createApiClient(timeout = API_TIMEOUT) {
  const client = createClient<paths>({
    baseUrl: BACKEND_DOMAIN,
    credentials: "include",
    fetch: createFetchWithTimeout(timeout),
  });

  client.use({
    onRequest({ request }) {
      const token = localStorage.getItem("token");
      if (token) request.headers.set("Authorization", `Bearer ${token}`);
      return request;
    },
  });

  return client;
}

export const apiClient = createApiClient();
