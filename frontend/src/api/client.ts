import createClient from "openapi-fetch";
import type { paths } from "@/api/generated/schema";
import { API_TIMEOUT, BACKEND_DOMAIN } from "@/utils/environment";

const fetchWithTimeout: typeof fetch = async (input, init) => {
  const timeoutSignal = AbortSignal.timeout(API_TIMEOUT);
  const signal = init?.signal
    ? AbortSignal.any([init.signal, timeoutSignal])
    : timeoutSignal;

  try {
    return await fetch(input, { ...init, signal });
  } catch (error) {
    console.error("[API Error]", error);
    throw error;
  }
};

export const apiClient = createClient<paths>({
  baseUrl: BACKEND_DOMAIN,
  credentials: "include",
  fetch: fetchWithTimeout,
});

apiClient.use({
  onRequest({ request }) {
    const token = localStorage.getItem("token");
    if (token) request.headers.set("Authorization", `Bearer ${token}`);
    return request;
  },
});
