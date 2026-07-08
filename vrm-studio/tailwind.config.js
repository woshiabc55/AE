/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        // 主色调：深空黑 + 青蓝 + 品红
        space: {
          900: "#0a0a0f",
          800: "#0f0f17",
          700: "#15151f",
          600: "#1a1a2e",
          500: "#22222e",
        },
        cyan: {
          DEFAULT: "#00d9ff",
          glow: "#33e8ff",
          dim: "#0088aa",
        },
        magenta: {
          DEFAULT: "#ff2e88",
          glow: "#ff5ca8",
          dim: "#aa1f5c",
        },
        bone: "#ffaa00",
        success: "#00ff88",
        warning: "#ff4444",
        ink: {
          50: "#e8e8f0",
          100: "#c8c8d8",
          200: "#9090a8",
          300: "#606078",
        },
      },
      fontFamily: {
        display: ['"Orbitron"', "sans-serif"],
        body: ['"Inter"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      boxShadow: {
        "cyan-glow": "0 0 12px rgba(0, 217, 255, 0.5), 0 0 24px rgba(0, 217, 255, 0.2)",
        "magenta-glow": "0 0 12px rgba(255, 46, 136, 0.5), 0 0 24px rgba(255, 46, 136, 0.2)",
        "bone-glow": "0 0 8px rgba(255, 170, 0, 0.6)",
        panel: "inset 0 0 0 1px rgba(0, 217, 255, 0.15), 0 8px 32px rgba(0, 0, 0, 0.5)",
      },
      backgroundImage: {
        "grid-glow":
          "linear-gradient(rgba(0, 217, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 217, 255, 0.05) 1px, transparent 1px)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "scan": "scan 4s linear infinite",
        "fade-in": "fade-in 0.2s ease-out",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translate(-50%, -8px)" },
          "100%": { opacity: "1", transform: "translate(-50%, 0)" },
        },
      },
    },
  },
  plugins: [],
};
