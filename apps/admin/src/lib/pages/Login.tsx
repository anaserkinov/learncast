import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/lib/components/ui/card";
import { useToast } from "@/lib/hooks/use-toast";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "@/lib/components/LanguageSwitcher";
import { getAppConfig } from "@/lib/app";

const Login = () => {
  const navigate = useNavigate();
  const { user, loginWithTelegram } = useAuth();
  const { toast } = useToast();
  const { t, i18n } = useTranslation();
  const appConfig = getAppConfig();

  useEffect(() => {
    if (user) {
      navigate("/lessons");
    }
  }, [user, navigate]);

  useEffect(() => {
    // Load the new Telegram Login library
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-login.js";
    script.async = true;

    script.onload = () => {
      const tg = (window as any).Telegram;
      if (!tg?.Login) return;

      tg.Login.init(
        {
          bot_id: appConfig.telegramBotId || appConfig.telegramBotUsername,
          request_access: true,
          lang: i18n.language,
        },
        async (user: { id_token: string } | null) => {
          if (!user?.id_token) return;
          try {
            await loginWithTelegram({ id_token: user.id_token });
            toast({
              title: t("auth.login"),
              description: t("auth.loginSuccess"),
            });
            navigate("/lessons");
          } catch (error) {
            toast({
              title: t("auth.login"),
              description:
                error instanceof Error ? error.message : t("common.tryAgain"),
              variant: "destructive",
            });
          }
        }
      );
    };

    const widgetContainer = document.getElementById("telegram-login-container");
    if (widgetContainer) {
      widgetContainer.innerHTML = "";
      widgetContainer.appendChild(script);
    }

    return () => {
      if (widgetContainer) {
        widgetContainer.innerHTML = "";
      }
      // Remove the script from head if appended there
      const existing = document.querySelector(
        'script[src="https://telegram.org/js/telegram-login.js"]'
      );
      existing?.remove();
    };
  }, [loginWithTelegram, navigate, toast, t, i18n.language, appConfig.telegramBotId, appConfig.telegramBotUsername]);

  const handleOpenLogin = () => {
    const tg = (window as any).Telegram;
    if (tg?.Login) {
      tg.Login.open();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-subtle p-4 relative">
      <div className="absolute top-4 right-4">
        <LanguageSwitcher variant="outline" showLabel />
      </div>

      <Card className="w-full max-w-md shadow-elegant animate-fade-in">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <img
              src={appConfig.appLogo}
              alt={appConfig.appName}
              className="h-20 w-20 object-contain rounded-lg"
            />
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            {appConfig.appName} Admin Panel
          </CardTitle>
          <p className="text-muted-foreground">{t("auth.signInWith")}</p>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-6">
          <div id="telegram-login-container" className="hidden" />
          <button
            onClick={handleOpenLogin}
            className="flex items-center gap-3 px-6 py-3 rounded-lg bg-[#2AABEE] hover:bg-[#1a9bde] text-white font-medium transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248-1.97 9.289c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.833.932z" />
            </svg>
            {t("auth.loginWithTelegram") || "Sign in with Telegram"}
          </button>
          <p className="text-sm text-muted-foreground text-center">
            By signing in, you agree to our terms and conditions
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
