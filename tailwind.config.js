/** @type {import('tailwindcss').Config} */

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.5rem",
        lg: "2.5rem",
      },
    },
    extend: {
      colors: {
        // 主调：温润象牙底 + 深墨主文字
        ivory: {
          50: "#FDFBF6",
          100: "#F7F2E9",
          200: "#EFE7D6",
          300: "#E4D7BE",
        },
        ink: {
          900: "#1C1B29",
          800: "#2A2935",
          700: "#3A3947",
          600: "#54535F",
          500: "#74737D",
          400: "#9A989F",
          300: "#C2C0C5",
          200: "#E0DEE2",
        },
        amber: {
          // 琥珀金强调
          400: "#D9A880",
          500: "#C8956D",
          600: "#B17C54",
        },
        // 语言主题色
        cambridge: {
          // 英语-剑桥蓝
          500: "#2C4A7C",
          400: "#3D5F94",
          600: "#1F3A63",
        },
        cinnabar: {
          // 日语-朱砂红
          500: "#C5483F",
          400: "#D5635A",
          600: "#A53A32",
        },
        indigo: {
          // 韩语-靛青
          500: "#3D5A80",
          400: "#50719A",
          600: "#2E4664",
        },
        // 功能色
        mint: {
          500: "#7FB069",
          400: "#94C47E",
        },
        coral: {
          500: "#E8826B",
          400: "#F09683",
        },
        violet: {
          500: "#8E7CC3",
          400: "#A496D1",
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        jp: ['"Noto Sans JP"', 'sans-serif'],
        kr: ['"Noto Sans KR"', 'sans-serif'],
      },
      fontSize: {
        "display-xl": ["clamp(3rem, 7vw, 6.5rem)", { lineHeight: "0.95", letterSpacing: "-0.03em" }],
        "display-lg": ["clamp(2.25rem, 5vw, 4rem)", { lineHeight: "1", letterSpacing: "-0.02em" }],
        "display-md": ["clamp(1.75rem, 3vw, 2.5rem)", { lineHeight: "1.05", letterSpacing: "-0.015em" }],
      },
      boxShadow: {
        card: "0 1px 2px rgba(28,27,41,0.04), 0 8px 24px -8px rgba(28,27,41,0.12)",
        "card-hover": "0 2px 4px rgba(28,27,41,0.06), 0 18px 40px -12px rgba(28,27,41,0.20)",
        "inner-line": "inset 0 0 0 1px rgba(28,27,41,0.08)",
        glow: "0 0 0 1px rgba(200,149,109,0.3), 0 12px 36px -8px rgba(200,149,109,0.35)",
      },
      animation: {
        "fade-up": "fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fadeIn 0.5s ease-out both",
        "slide-in": "slideIn 0.4s cubic-bezier(0.22,1,0.36,1) both",
        "float-slow": "floatSlow 8s ease-in-out infinite",
        "shimmer": "shimmer 2.5s linear infinite",
        "pop": "pop 0.4s cubic-bezier(0.34,1.56,0.64,1) both",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-12px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-14px) rotate(2deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pop: {
          "0%": { opacity: "0", transform: "scale(0.8)" },
          "60%": { transform: "scale(1.05)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
    },
  },
  plugins: [],
};
