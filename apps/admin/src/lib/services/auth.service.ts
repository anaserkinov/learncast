import { apiClient } from "../api/client";
import { SignInRequest, UserResponse } from "../types";

class AuthService {
  async login(request: SignInRequest): Promise<UserResponse> {
    const response = await apiClient.request<UserResponse>("/v1/admin/auth/login", {
      method: "POST",
      body: JSON.stringify(request),
    });
    
    // Tokens are set via Set-Cookie headers by the server
    // Store user data in localStorage for fallback
    localStorage.setItem("user", JSON.stringify(response));
    
    return response;
  }

  async logout(): Promise<void> {
    try {
      await apiClient.request("/v1/admin/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      apiClient.clearUserData();
    }
  }

  async checkAuth(): Promise<{ user: UserResponse | null; isAuthenticated: boolean }> {
    return apiClient.checkAuth();
  }

  getStoredUser(): UserResponse | null {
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
}

export const authService = new AuthService();
