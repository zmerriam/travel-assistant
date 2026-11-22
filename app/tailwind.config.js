/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Manrope', 'DM Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        app: '0 0 0 1px rgb(15 23 42 / 0.04), 0 24px 64px rgb(15 23 42 / 0.12)',
        card: '0 20px 45px -20px rgb(15 23 42 / 0.5)',
      },
    },
  },
  plugins: [],
}

