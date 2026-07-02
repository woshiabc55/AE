/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: { center: true },
    extend: {
      colors: {
        // 暗黑哥特基底
        abyss: { 950: "#05070f", 900: "#0a0e1c", 800: "#131929", 700: "#1d2540", 600: "#2a3556" },
        // 圣痕金（主辅色）
        stigmata: { 100: "#fbe9b8", 300: "#e8c47a", 500: "#d4a84a", 700: "#8a6a1f" },
        // 圣光蓝
        halo: { 400: "#9fe8ff", 500: "#5fd0ff", 600: "#2a9bd8" },
        // 血红
        blood: { 400: "#e8404a", 500: "#c01828", 700: "#7a0f1a" },
        // 暗影紫
        umbra: { 400: "#b989ff", 500: "#7b5ea7", 700: "#3a2860" },
        moon: "#cfe0f0",
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', "monospace"],
        gothic: ['"Cinzel"', "serif"],
        term: ['"JetBrains Mono"', "monospace"],
      },
      animation: {
        flicker: "flicker 3s infinite",
        "stigmata-fall": "stigmata-fall 6s linear infinite",
        "in": "in 0.3s ease-out",
        glow: "glow 2s ease-in-out infinite",
      },
      keyframes: {
        flicker: {
          "0%,100%": { opacity: "1" },
          "48%": { opacity: "0.85" },
          "50%": { opacity: "0.4" },
          "52%": { opacity: "0.9" },
        },
        "stigmata-fall": {
          "0%": { transform: "translateY(-10%)", opacity: "0" },
          "10%": { opacity: "1" },
          "100%": { transform: "translateY(110vh)", opacity: "0.3" },
        },
        in: { "0%": { opacity: "0", transform: "translateY(8px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        glow: { "0%,100%": { filter: "drop-shadow(0 0 4px currentColor)" }, "50%": { filter: "drop-shadow(0 0 12px currentColor)" } },
      },
    },
  },
  plugins: [],
};
