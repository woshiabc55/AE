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
        ink: {
          900: "#06080C",
          800: "#0A0E14",
          700: "#0F1420",
          600: "#161C2C",
          500: "#1F2738",
          400: "#2A3346",
        },
        neon: {
          green: "#00FF9C",
          cyan: "#00D9FF",
          violet: "#A855F7",
          pink: "#FF2E93",
          orange: "#FF6B35",
          yellow: "#FFD93D",
        },
      },
      fontFamily: {
        display: ['"Orbitron"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
        sans: ['"Noto Sans SC"', "sans-serif"],
      },
      backgroundImage: {
        "grid-glow":
          "linear-gradient(rgba(0,255,156,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,156,0.06) 1px, transparent 1px)",
        "scanline":
          "repeating-linear-gradient(0deg, rgba(0,255,156,0.04) 0px, rgba(0,255,156,0.04) 1px, transparent 1px, transparent 3px)",
        "noise":
          "radial-gradient(circle at 20% 30%, rgba(168,85,247,0.18), transparent 40%), radial-gradient(circle at 80% 70%, rgba(0,217,255,0.18), transparent 40%)",
      },
      boxShadow: {
        "neon-green": "0 0 20px rgba(0,255,156,0.35), 0 0 40px rgba(0,255,156,0.15)",
        "neon-cyan": "0 0 20px rgba(0,217,255,0.35), 0 0 40px rgba(0,217,255,0.15)",
        "neon-pink": "0 0 20px rgba(255,46,147,0.35), 0 0 40px rgba(255,46,147,0.15)",
        "neon-violet": "0 0 20px rgba(168,85,247,0.35), 0 0 40px rgba(168,85,247,0.15)",
        "card-3d": "0 10px 30px rgba(0,0,0,0.55), 0 0 0 1px rgba(0,255,156,0.08), inset 0 1px 0 rgba(255,255,255,0.04)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "scan": "scan 6s linear infinite",
        "float": "float 8s ease-in-out infinite",
        "blink": "blink 1.1s steps(2, start) infinite",
        "shimmer": "shimmer 2.5s linear infinite",
        "glow-pulse": "glowPulse 3s ease-in-out infinite",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        blink: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0 },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(0,255,156,0.25)" },
          "50%": { boxShadow: "0 0 35px rgba(0,255,156,0.55)" },
        },
      },
    },
  },
  plugins: [],
};
