/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0B1020",
          800: "#11162A",
          700: "#181E36",
          600: "#232A47",
          500: "#2A3052",
        },
        brand: {
          violet: "#7C5CFF",
          lavender: "#A593FF",
          cyan: "#22D3EE",
          pink: "#FF6B8A",
          amber: "#FFB547",
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
