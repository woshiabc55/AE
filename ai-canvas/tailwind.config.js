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
        // 深空蓝灰主色
        space: {
          950: "#070a0f",
          900: "#0f1419",
          800: "#161c24",
          700: "#1f2730",
          600: "#2a3441",
          500: "#3a4655",
          400: "#5a6878",
          300: "#8a96a8",
          200: "#bcc8d8",
          100: "#e6ecf5",
        },
        // 电光青强调色
        cyan: {
          glow: "#22d3ee",
          dim: "#0e7490",
        },
        // 珊瑚橙警示色
        coral: {
          500: "#fb923c",
          400: "#fdba74",
          600: "#ea580c",
        },
        // 节点类型色
        node: {
          process: "#3b82f6",   // 流程蓝
          decision: "#facc15",  // 判断黄
          note: "#22c55e",      // 注释绿
          mind: "#a855f7",      // 思维紫
          input: "#06b6d4",     // 输入青
          output: "#ec4899",    // 输出粉
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        sans: ['"Space Grotesk"', '"PingFang SC"', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: "0 0 24px rgba(34, 211, 238, 0.35)",
        "glow-coral": "0 0 24px rgba(251, 146, 60, 0.35)",
        panel: "0 8px 32px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.04)",
        node: "0 4px 12px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-in": "slideIn 0.3s ease-out",
        "glow-pulse": "glowPulse 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(12px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 12px rgba(34, 211, 238, 0.2)" },
          "50%": { boxShadow: "0 0 24px rgba(34, 211, 238, 0.45)" },
        },
      },
      backgroundImage: {
        "grid-dots": "radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};
