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
        // 军事战术 + 复古像素 调色板
        tactical: {
          black: "#0d0f0c",
          green: "#1a2417",
          darkgreen: "#111a0f",
          sand: "#3a3220",
          DEFAULT: "#1a2417",
        },
        hud: {
          amber: "#ffb000",
          green: "#3dd23a",
          blue: "#3aa6ff",
          yellow: "#ffd23a",
          red: "#ff3b3b",
          white: "#e8e8d8",
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', "monospace"],
        mono: ['"VT323"', "monospace"],
      },
      boxShadow: {
        pixel: "0 0 0 2px #0d0f0c, 0 0 0 4px #ffb000",
      },
      animation: {
        blink: "blink 1s steps(2, start) infinite",
        flicker: "flicker 3s linear infinite",
        scan: "scan 6s linear infinite",
      },
      keyframes: {
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "92%": { opacity: "1" },
          "94%": { opacity: "0.6" },
          "96%": { opacity: "1" },
          "97%": { opacity: "0.7" },
          "98%": { opacity: "1" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
    },
  },
  plugins: [],
};
