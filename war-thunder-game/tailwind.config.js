/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // 工业军事写实配色
        steel: {
          900: '#0d0f0a',
          800: '#14180f',
          700: '#1b2014',
          600: '#252b1a',
          500: '#3a4226',
          400: '#5a6638',
          300: '#8a9554',
        },
        brass: {
          DEFAULT: '#9c8c4a',
          light: '#c4b370',
          dark: '#6b5f30',
        },
        military: {
          DEFAULT: '#7cc043',
          dark: '#4a7329',
        },
        warn: '#c44545',
        caution: '#d6a636',
        bone: '#e8e3d3',
        ash: '#8a8472',
      },
      fontFamily: {
        stencil: ['"Black Ops One"', '"Saira Stencil One"', 'Impact', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"IBM Plex Mono"', 'ui-monospace', 'monospace'],
        display: ['"Saira Stencil One"', 'Impact', 'sans-serif'],
      },
      boxShadow: {
        'inset-frame': 'inset 0 0 0 1px rgba(156,140,74,0.35)',
        'glow-brass': '0 0 12px rgba(156,140,74,0.5)',
      },
      animation: {
        'pulse-fast': 'pulse 0.6s ease-in-out infinite',
        'scan': 'scan 2.4s linear infinite',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
      },
    },
  },
  plugins: [],
};
