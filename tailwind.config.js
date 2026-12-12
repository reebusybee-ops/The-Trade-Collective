/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Manrope", "Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      colors: {
        ink: "#090a12",
        panel: "#11131f",
        violet: "#9b8cff",
        mint: "#8de5c1"
      },
      boxShadow: {
        glow: "0 0 60px rgba(155, 140, 255, .12)"
      }
    }
  },
  plugins: []
};