import { createApp } from "@/lib/app";
import logo from "./assets/logo.jpg";

createApp({
  baseUrl: "https://api.anasmusa.me/learncast",
  appName: "LearnCast",
  appLogo: logo,
  telegramBotUsername: "learncast_bot",
  description: "Admin panel for managing educational content on LearnCast platform",
  author: "LearnCast",
  
  // Light theme - coral primary from logo
  theme: {
    primary: "12 70% 54%",            // Coral #de7064 from logo
    primaryForeground: "0 0% 100%",
    secondary: "255 45% 68%",         // Purple accent #9B87D6
    secondaryForeground: "0 0% 100%",
    accent: "205 65% 70%",            // Light blue #7EB8E5
    accentForeground: "215 45% 10%",
    background: "220 20% 97%",
    foreground: "215 45% 12%",
    card: "0 0% 100%",
    cardForeground: "215 45% 12%",
    muted: "220 15% 94%",
    mutedForeground: "215 15% 45%",
    border: "220 15% 88%",
    input: "220 15% 88%",
    ring: "12 70% 54%",
  },
  
  // Dark theme - coral primary from logo for better visibility
  themeDark: {
    primary: "12 70% 54%",            // Coral #de7064 from logo (bright on dark)
    primaryForeground: "0 0% 100%",
    secondary: "255 45% 68%",         // Purple accent
    secondaryForeground: "0 0% 100%",
    accent: "205 65% 70%",            // Light blue
    accentForeground: "0 0% 100%",
    background: "220 12% 13%",        // Neutral dark gray (reduced blue saturation)
    foreground: "0 0% 95%",           // Almost white
    card: "220 10% 17%",              // Neutral dark gray card
    cardForeground: "0 0% 95%",
    muted: "220 10% 22%",
    mutedForeground: "0 0% 75%",      // Neutral gray text
    border: "220 10% 28%",
    input: "220 10% 28%",
    ring: "12 70% 54%",               // Match primary
  },
});
