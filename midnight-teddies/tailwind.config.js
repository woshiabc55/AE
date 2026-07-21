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
        ink: "#0a0a0f",
        ink2: "#12121a",
        blood: "#c41e3a",
        blood2: "#8b0a1f",
        amber: "#ffb627",
        plum: "#6a4c93",
        rust: "#7a3b1d",
        moss: "#3fb950",
        ash: "#da3633",
        snow: "#d4d4d4",
      },
      fontFamily: {
        horror: ['Creepster', 'cursive'],
        term: ['VT323', 'monospace'],
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      animation: {
        flicker: 'flicker 4s linear infinite',
        flickerFast: 'flicker 1.2s steps(2) infinite',
        scan: 'scan 6s linear infinite',
        shake: 'shake 0.4s ease-in-out infinite',
        glitch: 'glitch 0.18s steps(2) infinite',
        breathe: 'breathe 3.5s ease-in-out infinite',
      },
      keyframes: {
        flicker: {
          '0%, 19%, 21%, 23%, 25%, 54%, 56%, 100%': { opacity: '1' },
          '20%, 24%, 55%': { opacity: '0.35' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        shake: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '25%': { transform: 'translate(-6px, 3px)' },
          '50%': { transform: 'translate(5px, -4px)' },
          '75%': { transform: 'translate(-3px, 5px)' },
        },
        glitch: {
          '0%': { transform: 'translate(0)', filter: 'hue-rotate(0deg)' },
          '50%': { transform: 'translate(-3px, 2px)', filter: 'hue-rotate(20deg)' },
          '100%': { transform: 'translate(2px, -2px)', filter: 'hue-rotate(-15deg)' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.9' },
          '50%': { transform: 'scale(1.03)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
