import axios from "axios";
import { toast } from "sonner";
import { useAuthStore } from "../store/authStore";
import { disconnectSocket } from "./socket";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json"
  }
});

let refreshPromise = null;
let authExpiredHandler = null;

export function setAuthExpiredHandler(handler) {
  authExpiredHandler = handler;
}

function isAuthEndpoint(url = "") {
  return (
    url.includes("/auth/login") ||
    url.includes("/auth/register") ||
    url.includes("/auth/refresh") ||
    url.includes("/auth/forgot-password") ||
    url.includes("/auth/reset-password")
  );
}

async function refreshSessionToken() {
  if (!refreshPromise) {
    const refreshToken =
      useAuthStore.getState().refreshToken ||
      window.localStorage.getItem("prolms_refresh_token");

    refreshPromise = axios
      .post(
        `${BASE_URL}/auth/refresh`,
        refreshToken ? { refreshToken } : {},
        { withCredentials: true }
      )
      .then((res) => {
        const data = res.data?.data;
        if (!data?.tokens?.accessToken) {
          throw new Error("Unable to refresh session");
        }
        useAuthStore.getState().setSession(data);
        return data.tokens.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function handleSessionExpired() {
  const { clearSession, user, accessToken } = useAuthStore.getState();
  const hadSession = Boolean(user || accessToken || window.localStorage.getItem("prolms_access_token"));

  clearSession();
  disconnectSocket();

  if (hadSession) {
    toast.error("Your session has expired. Please sign in again.", {
      id: "session-expired"
    });
    if (authExpiredHandler) {
      authExpiredHandler();
    } else if (!window.location.pathname.startsWith("/login")) {
      window.location.assign("/login?expired=1");
    }
  }
}

apiClient.interceptors.request.use((config) => {
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers?.setContentType?.(undefined);
  }

  const token =
    useAuthStore.getState().accessToken ||
    window.localStorage.getItem("prolms_access_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      const hadAuthHeader = Boolean(originalRequest.headers?.Authorization);

      if (hadAuthHeader) {
        originalRequest._retry = true;
        try {
          const newAccessToken = await refreshSessionToken();
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        } catch {
          handleSessionExpired();
          return Promise.reject(new Error("Your session has expired. Please sign in again."));
        }
      }
    }

    const details = error.response?.data?.details;
    const firstDetail = Array.isArray(details) && details.length > 0 ? details[0].message : "";
    const baseMessage = error.response?.data?.message || "Something went wrong";
    const message = firstDetail && baseMessage === "Validation failed"
      ? `${baseMessage}: ${firstDetail}`
      : baseMessage;

    return Promise.reject(new Error(message));
  }
);
