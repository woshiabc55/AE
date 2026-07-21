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
        grass: { DEFAULT: "#6fae4a", dark: "#4f8a32", light: "#9bd06f" },
        wood: { DEFAULT: "#7a4a23", dark: "#5a3415", light: "#a36a3a" },
        gold: "#f4c542",
        elixir: "#b14ad8",
        gem: "#3fd0c9",
        trophy: "#ff8c2b",
        parchment: "#f3e3c3",
      },
      fontFamily: {
        display: ['"MedievalSharp"', '"Cinzel"', 'serif'],
        body: ['"Quicksand"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        wood: "inset 0 2px 0 rgba(255,255,255,.25), inset 0 -3px 0 rgba(0,0,0,.35), 0 4px 8px rgba(0,0,0,.35)",
        panel: "0 10px 30px rgba(0,0,0,.45), inset 0 0 0 2px rgba(122,74,35,.6)",
      },
      keyframes: {
        pop: { "0%": { transform: "scale(.9)", opacity: "0" }, "100%": { transform: "scale(1)", opacity: "1" } },
        floaty: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
      },
      animation: {
        pop: "pop .18s ease-out",
        floaty: "floaty 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
