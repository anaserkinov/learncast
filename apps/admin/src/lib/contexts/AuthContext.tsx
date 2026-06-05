import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { authService, UserResponse } from "@/lib";
import { TelegramLoginData, GoogleLoginData } from "@/lib/types/auth";

interface AuthContextType {
  user: UserResponse | null;
  loginWithTelegram: (data: TelegramLoginData) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { user, isAuthenticated } = await authService.checkAuth();
        if (isAuthenticated && user) {
          setUser(user);
          localStorage.setItem("user", JSON.stringify(user));
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    const onForcedLogout = () => {
      setUser(null);
    };

    window.addEventListener("auth:logout", onForcedLogout);
    checkAuth();

    return () => {
      window.removeEventListener("auth:logout", onForcedLogout);
    };
  }, []);

  const loginWithTelegram = async (data: TelegramLoginData) => {
    const response = await authService.login({ method: "telegram", data });
    setUser(response);
    localStorage.setItem("user", JSON.stringify(response));
  };

  const loginWithGoogle = async (idToken: string) => {
    const response = await authService.login({
      method: "google",
      data: { id_token: idToken } as GoogleLoginData,
    });
    setUser(response);
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginWithTelegram, loginWithGoogle, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
