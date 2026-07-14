/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#070a13',
        darkCard: '#101726',
        darkBorder: '#1e293b',
        brandPrimary: '#38bdf8',
        brandSecondary: '#4f46e5',
      }
    },
  },
  plugins: [],
}
