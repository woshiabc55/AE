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
        // 主色：樱花粉系
        sakura: {
          50: "#FFF5F7",
          100: "#FFE4EC",
          200: "#FFCAD8",
          300: "#FFB7C5",
          400: "#FF8FA8",
          500: "#FF6B8E",
          600: "#E85278",
          700: "#C03A5F",
          800: "#8F2A47",
          900: "#5C1B2E",
        },
        cream: {
          50: "#FFFCFD",
          100: "#FFF7F2",
          200: "#FFF0E8",
          300: "#FBE4D6",
        },
        wood: {
          300: "#E8C9A0",
          400: "#D4A574",
          500: "#B08352",
          600: "#8B6239",
        },
        mint: {
          300: "#D4F0E6",
          400: "#B5E6D8",
          500: "#8FD4BF",
        },
        berry: {
          300: "#E0CFE0",
          400: "#C8A2C8",
          500: "#A87BA8",
        },
        honey: {
          300: "#FBE4A0",
          400: "#F4C95D",
          500: "#E0AC3D",
        },
      },
      fontFamily: {
        title: ['"Zen Maru Gothic"', '"Noto Sans SC"', "sans-serif"],
        body: ['"Noto Sans SC"', '"Zen Maru Gothic"', "sans-serif"],
        num: ['"M PLUS Rounded 1c"', '"Zen Maru Gothic"', "sans-serif"],
      },
      borderRadius: {
        soft: "16px",
        chubby: "24px",
        pill: "9999px",
      },
      boxShadow: {
        soft: "0 4px 16px -4px rgba(255, 145, 170, 0.25)",
        chubby: "0 8px 24px -6px rgba(255, 145, 170, 0.35)",
        inner2: "inset 0 2px 4px rgba(180, 100, 130, 0.15)",
        press: "inset 0 3px 6px rgba(140, 60, 90, 0.25)",
      },
      keyframes: {
        floaty: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        breath: {
          "0%,100%": { transform: "scale(1)", opacity: "0.95" },
          "50%": { transform: "scale(1.02)", opacity: "1" },
        },
        petalFall: {
          "0%": { transform: "translate(0,-10vh) rotate(0deg)", opacity: "0" },
          "10%": { opacity: "0.9" },
          "100%": { transform: "translate(var(--drift,40px),110vh) rotate(540deg)", opacity: "0" },
        },
        popIn: {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "70%": { transform: "scale(1.08)", opacity: "1" },
          "100%": { transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        heartFloat: {
          "0%": { transform: "translateY(0) scale(0.4)", opacity: "0" },
          "20%": { opacity: "1" },
          "100%": { transform: "translateY(-80px) scale(1.2)", opacity: "0" },
        },
        steamRise: {
          "0%": { transform: "translateY(0) scale(1)", opacity: "0.6" },
          "100%": { transform: "translateY(-40px) scale(1.6)", opacity: "0" },
        },
      },
      animation: {
        floaty: "floaty 3s ease-in-out infinite",
        breath: "breath 4s ease-in-out infinite",
        popIn: "popIn 0.4s cubic-bezier(0.34,1.56,0.64,1)",
        shimmer: "shimmer 2.5s linear infinite",
        heartFloat: "heartFloat 1.2s ease-out forwards",
        steamRise: "steamRise 2.2s ease-out infinite",
      },
    },
  },
  plugins: [],
};
