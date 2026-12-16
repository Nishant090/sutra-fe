import axios, { type InternalAxiosRequestConfig } from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Prevent the same request from being retried more than once.
type RetryConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

// All failed requests share this one refresh operation.
let refreshPromise: Promise<void> | null = null;

function refreshAccessToken(): Promise<void> {
  // If refresh is already running, reuse the existing promise.
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_URL}/api/v1/auth/refresh`, {}, { withCredentials: true })
      .then(() => undefined)
      .finally(() => {
        // Allow a future refresh attempt when this one finishes.
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config as RetryConfig | undefined;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const isUnauthorized = error.response?.status === 401;
    const alreadyRetried = originalRequest._retry;

    if (!isUnauthorized || alreadyRetried) {
      return Promise.reject(error);
    }

    const url = originalRequest.url ?? "";

    // Never try to refresh after login or refresh itself fails.
    if (
      url.includes("/auth/login") ||
      url.includes("/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Concurrent requests wait for the same refresh operation.
      await refreshAccessToken();

      // Retry this request after refresh succeeds.
      return api(originalRequest);
    } catch (refreshError) {
      // Refresh failed: the session can no longer be renewed.
      //
      // We do NOT force a redirect to /login here. That broke every public
      // page (shop, reset password, verify email) for logged-out visitors.
      // Instead we tell the app (see App.tsx), which logs the user out.
      // The route guards in AppRoutes.tsx then send people to /login only
      // when they are on a page that needs an account.
      window.dispatchEvent(new Event("auth:expired"));

      return Promise.reject(refreshError);
    }
  },
);