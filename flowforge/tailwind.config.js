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
        base: "var(--bg-base)",
        panel: "var(--bg-panel)",
        canvas: "var(--bg-canvas)",
        elevated: "var(--bg-elevated)",
        edge: {
          DEFAULT: "var(--border)",
          strong: "var(--border-strong)",
        },
        ink: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
        },
        brand: "var(--accent)",
        ai: "var(--ai)",
        cat: {
          event: "var(--cat-event)",
          function: "var(--cat-function)",
          variable: "var(--cat-variable)",
          control: "var(--cat-control)",
          ai: "var(--cat-ai)",
        },
      },
      fontFamily: {
        display: ['"Chakra Petch"', "sans-serif"],
        sans: ['"IBM Plex Sans"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      boxShadow: {
        glow: "0 0 24px var(--accent-glow)",
        "glow-ai": "0 0 24px var(--ai-glow)",
        node: "0 8px 28px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.06)",
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 0 0 var(--ai-glow)" },
          "50%": { boxShadow: "0 0 0 8px transparent" },
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(6px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "dash-flow": {
          to: { strokeDashoffset: "-24" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "pulse-glow": "pulse-glow 1.8s ease-in-out infinite",
        "fade-in-up": "fade-in-up 0.32s cubic-bezier(0.16,1,0.3,1) both",
        "dash-flow": "dash-flow 0.7s linear infinite",
        shimmer: "shimmer 2.4s linear infinite",
      },
    },
  },
  plugins: [],
};
