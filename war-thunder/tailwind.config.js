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
        // 军事主题色
        steel: {
          50: '#f5f6f7',
          100: '#e6e8ea',
          200: '#c8ccd1',
          300: '#9aa1a9',
          400: '#6b7279',
          500: '#4a5240',
          600: '#3a4046',
          700: '#2b2f33',
          800: '#1d2024',
          900: '#0f1113',
        },
        olive: {
          DEFAULT: '#4a5240',
          light: '#5e6850',
          dark: '#363d30',
        },
        warn: '#e87722',
        damage: '#c0392b',
        allied: '#2e86de',
        axis: '#c0392b',
        ammo: '#f1c40f',
        armor: '#27ae60',
        br: '#8e44ad',
      },
      fontFamily: {
        display: ['Oswald', 'sans-serif'],
        body: ['Rajdhani', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'inset-metal': 'inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -2px 4px rgba(0,0,0,0.4)',
        'rivet': '0 2px 0 rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
      },
      animation: {
        'pulse-fast': 'pulse 0.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flash': 'flash 0.3s ease-out',
        'muzzle': 'muzzle 0.15s ease-out',
      },
      keyframes: {
        flash: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        muzzle: {
          '0%': { transform: 'scale(0.5)', opacity: '1' },
          '100%': { transform: 'scale(2)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
};
