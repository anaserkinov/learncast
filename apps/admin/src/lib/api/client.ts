import { UserResponse } from "../types";

let currentLanguage = localStorage.getItem("language") || "en";

export const setApiLanguage = (lang: string) => {
  currentLanguage = lang;
  localStorage.setItem("language", lang);
};

export const getApiLanguage = () => currentLanguage;

class ApiError extends Error {
  status: number;
  code?: number;

  constructor(status: number, message: string, code?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

class ApiClient {
  private isRefreshing = false;
  private refreshPromise: Promise<boolean> | null = null;
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setBaseUrl(url: string) {
    this.baseUrl = url;
  }

  getBaseUrl() {
    return this.baseUrl;
  }

  clearUserData() {
    localStorage.removeItem("user");
  }

  private notifyLoggedOut() {
    this.clearUserData();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("auth:logout"));
    }
  }

  private getStoredUser(): UserResponse | null {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        return JSON.parse(storedUser);
      } catch {
        return null;
      }
    }
    return null;
  }

  private async refreshAccessToken(): Promise<boolean> {
    const response = await fetch(`${this.baseUrl}/v1/admin/auth/refresh-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept-Language": currentLanguage,
        },
        credentials: "include",
      });

      if (response.status === 401) {
        return false;
      }

      if (!response.ok) {
        // Server error (5xx) or other non-401 error - don't treat as auth failure
        throw new ApiError(response.status, "Token refresh failed");
      }

      return true;
  }

  async checkAuth(): Promise<{ user: UserResponse | null; isAuthenticated: boolean }> {
    try {
      const user = await this.request<UserResponse>("/v1/admin/me", { method: "GET" });
      return { user, isAuthenticated: true };
    } catch (error) {
      // If auth is invalid, do NOT trust localStorage fallback.
      if (error instanceof ApiError && error.status === 401) {
        this.notifyLoggedOut();
        return { user: null, isAuthenticated: false };
      }

      // Non-auth errors: keep UX usable by falling back to stored user
      const storedUser = this.getStoredUser();
      if (storedUser) {
        return { user: storedUser, isAuthenticated: true };
      }

      this.clearUserData();
      return { user: null, isAuthenticated: false };
    }
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const makeRequest = async (): Promise<Response> => {
      const headers: HeadersInit = {
        "Accept-Language": currentLanguage,
        ...options.headers,
      };

      if (!(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
      }

      return fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
        credentials: "include",
      });
    };

    let response = await makeRequest();

    // Handle 401 by refreshing token
    if (response.status === 401) {
      if (!this.isRefreshing) {
        this.isRefreshing = true;
        this.refreshPromise = this.refreshAccessToken()
          .then((refreshed) => {
            this.isRefreshing = false;
            this.refreshPromise = null;
            return refreshed;
          })
          .catch((error) => {
            this.isRefreshing = false;
            this.refreshPromise = null;
            throw error;
          });
      }

      if (this.refreshPromise) {
        try {
          const refreshed = await this.refreshPromise;
          if (refreshed) {
            response = await makeRequest();
          } else {
            // Refresh returned false (401) - auth is invalid
            this.notifyLoggedOut();
            throw new ApiError(401, "Unauthorized");
          }
        } catch (error) {
          throw error;
        }
      }
    }

    // If still 401 after retry, logout
    if (response.status === 401) {
      this.notifyLoggedOut();
      throw new ApiError(401, "Unauthorized");
    }

    const json = await response.json().catch(() => null);

    if (!json) {
      throw new ApiError(response.status, "Invalid response format");
    }

    const { code, message, data } = json;

    if (code !== 0) {
      throw new ApiError(response.status, message || "Something went wrong", code);
    }

    return data as T;
  }
}

// Default instance - will be configured by app
export const apiClient = new ApiClient("");

export const initializeApiClient = (baseUrl: string) => {
  apiClient.setBaseUrl(baseUrl);
};

