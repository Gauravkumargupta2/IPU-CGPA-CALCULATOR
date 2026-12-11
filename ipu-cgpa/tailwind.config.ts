import type { Config } from "tailwindcss";
export default {
  darkMode: "class",
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: { extend: {
    fontFamily: { sans: ["Outfit", "system-ui", "sans-serif"] },
    colors: { crimson: { 50: "#FFF5F5", 100: "#FDE3E3", 500: "#DC2626", 600: "#B91C1C", 800: "#7F1D1D", 950: "#2A0A0C" } },
  } },
} satisfies Config;
