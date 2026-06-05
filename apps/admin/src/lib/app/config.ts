export interface AppTheme {
  // Core colors (HSL values without hsl() wrapper, e.g., "35 85% 60%")
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  muted: string;
  mutedForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
}

export interface AppThemeDark extends Partial<AppTheme> {}

export interface AppConfig {
  baseUrl: string;
  appName: string;
  appLogo: string;
  telegramBotUsername: string;
  telegramBotId?: string;
  description?: string;
  author?: string;
  theme?: Partial<AppTheme>;
  themeDark?: AppThemeDark;
}

let appConfig: AppConfig = {
  baseUrl: "",
  appName: "",
  appLogo: "",
  telegramBotUsername: "",
  description: "",
  author: "",
};

export const getAppConfig = () => appConfig;

export const setAppConfig = (config: Partial<AppConfig>) => {
  appConfig = { ...appConfig, ...config };
  
  // Update document title
  document.title = `${config.appName} Admin Panel`;
  
  // Update favicon dynamically
  if (config.appLogo) {
    updateFavicon(config.appLogo);
  }
  
  // Update meta tags
  const updateMeta = (name: string, content: string, isProperty = false) => {
    const attr = isProperty ? "property" : "name";
    let el = document.querySelector(`meta[${attr}="${name}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, name);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  };
  
  const description = config.description || `Admin panel for managing content on ${config.appName} platform`;
  updateMeta("description", description);
  updateMeta("author", config.author || config.appName || "");
  updateMeta("og:title", `${config.appName} Admin Panel`, true);
  updateMeta("og:description", description, true);
  
  // Apply theme colors
  if (config.theme) {
    applyTheme(config.theme, false);
  }
  if (config.themeDark) {
    applyTheme(config.themeDark, true);
  }
};

const updateFavicon = (logoUrl: string) => {
  // Remove existing favicon links
  const existingFavicons = document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]');
  existingFavicons.forEach(el => el.remove());
  
  // Create new favicon link
  const link = document.createElement("link");
  link.rel = "icon";
  link.href = logoUrl;
  
  // Determine type based on extension
  const ext = logoUrl.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'png':
      link.type = "image/png";
      break;
    case 'jpg':
    case 'jpeg':
      link.type = "image/jpeg";
      break;
    case 'svg':
      link.type = "image/svg+xml";
      break;
    case 'ico':
    default:
      link.type = "image/x-icon";
      break;
  }
  
  document.head.appendChild(link);
};

const applyTheme = (theme: Partial<AppTheme>, isDark: boolean) => {
  const root = document.documentElement;
  const prefix = isDark ? ".dark" : ":root";
  
  // Create or update style element for theme
  let styleEl = document.getElementById(isDark ? "app-theme-dark" : "app-theme-light");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = isDark ? "app-theme-dark" : "app-theme-light";
    document.head.appendChild(styleEl);
  }
  
  const cssVars: string[] = [];
  
  const themeMap: Record<keyof AppTheme, string> = {
    primary: "--primary",
    primaryForeground: "--primary-foreground",
    secondary: "--secondary",
    secondaryForeground: "--secondary-foreground",
    accent: "--accent",
    accentForeground: "--accent-foreground",
    background: "--background",
    foreground: "--foreground",
    card: "--card",
    cardForeground: "--card-foreground",
    popover: "--popover",
    popoverForeground: "--popover-foreground",
    muted: "--muted",
    mutedForeground: "--muted-foreground",
    destructive: "--destructive",
    destructiveForeground: "--destructive-foreground",
    border: "--border",
    input: "--input",
    ring: "--ring",
  };
  
  for (const [key, cssVar] of Object.entries(themeMap)) {
    const value = theme[key as keyof AppTheme];
    if (value) {
      cssVars.push(`${cssVar}: ${value};`);
    }
  }
  
  // Generate dynamic gradients and shadow based on primary color if it exists
  if (theme.primary) {
    const primaryColor = theme.primary;
    // Generate primary gradient from primary to a lighter variant
    cssVars.push(`--gradient-primary: linear-gradient(135deg, hsl(${primaryColor}), hsl(${primaryColor.split(' ')[0]} ${Math.min(100, parseInt(primaryColor.split(' ')[1]) + 10)}% ${Math.min(100, parseInt(primaryColor.split(' ')[2]) + 8)}%));`);
    // Generate secondary gradient (keep consistent with secondary color or derive from primary)
    if (theme.secondary) {
      cssVars.push(`--gradient-secondary: linear-gradient(135deg, hsl(${theme.secondary}), hsl(${theme.secondary.split(' ')[0]} ${Math.min(100, parseInt(theme.secondary.split(' ')[1]) + 10)}% ${Math.min(100, parseInt(theme.secondary.split(' ')[2]) + 8)}%));`);
    }
    // Generate shadow based on primary color
    cssVars.push(`--shadow-elegant: 0 4px 20px -4px hsl(${primaryColor} / 0.15);`);
  }
  
  if (cssVars.length > 0) {
    styleEl.textContent = `${prefix} { ${cssVars.join(" ")} }`;
  }
};
