// Entry point - dynamically import the selected app via Vite env `VITE_APP` (default: learncast)
const appName = import.meta.env.VITE_APP || "learncast";

const apps: Record<string, () => Promise<any>> = {
  learncast: () => import("./apps/learncast/index.ts"),
};

const loadApp = apps[appName];

if (loadApp) {
  loadApp().catch((err) => console.error(`Failed to load app "${appName}"`, err));
} else {
  console.error(`App "${appName}" not found`);
}
