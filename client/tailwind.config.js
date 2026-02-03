/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // "Stitch" inspired palette
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9', // Sky blue-ish
          600: '#0284c7',
          700: '#0369a1',
        },
        secondary: {
          500: '#64748b',
          900: '#0f172a', // Dark slate
        },
        background: '#f8fafc', // Light gray bg
      }
    },
  },
  plugins: [],
}
