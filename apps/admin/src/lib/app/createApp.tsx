import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../contexts/AuthContext";
import { AudioProvider } from "../contexts/AudioContext";
import { PaginationProvider } from "../contexts/PaginationContext";
import { initializeApiClient, setApiLanguage } from "../api/client";
import { setAppConfig, AppConfig, AppTheme, AppThemeDark } from "./config";
import { AppRoutes } from "./AppRoutes";
import "../i18n/config";
import "../styles/index.css";

export interface CreateAppOptions {
  baseUrl: string;
  appName: string;
  appLogo: string;
  telegramBotUsername: string;
  description?: string;
  author?: string;
  theme?: Partial<AppTheme>;
  themeDark?: AppThemeDark;
}

export const createApp = (options: CreateAppOptions) => {
  // Set app configuration (includes favicon and theme)
  setAppConfig({
    baseUrl: options.baseUrl,
    appName: options.appName,
    appLogo: options.appLogo,
    telegramBotUsername: options.telegramBotUsername,
    description: options.description,
    author: options.author,
    theme: options.theme,
    themeDark: options.themeDark,
  });

  // Initialize API client with base URL
  initializeApiClient(options.baseUrl);

  // Set default language from localStorage or fallback to 'en'
  const savedLanguage = localStorage.getItem("language") || "en";
  setApiLanguage(savedLanguage);

  const queryClient = new QueryClient();

  const rootElement = document.getElementById("root");
  if (!rootElement) {
    throw new Error("Root element not found");
  }

  createRoot(rootElement).render(
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AudioProvider>
            <PaginationProvider>
              <AppRoutes />
            </PaginationProvider>
          </AudioProvider>
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
};
