/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#F2F5F9",
          100: "#E3E9F1",
          200: "#C5D1E0",
          300: "#9AAEC6",
          600: "#2A4A73",
          700: "#1E3A5F",
          800: "#162D4A",
          900: "#0F2136",
          950: "#0A1726",
        },
        gold: {
          50: "#FBF7EC",
          100: "#F5ECD3",
          200: "#EBD9A8",
          300: "#E0C47A",
          400: "#D4B05E",
          500: "#C9A24A",
          600: "#A8862F",
          700: "#8C6C29",
        },
        cream: "#F8F6F2",
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Fraunces Variable"', "Georgia", "Cambria", "serif"],
      },
    },
  },
  plugins: [],
}
