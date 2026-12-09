/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans Thai"', 'system-ui', 'sans-serif'],
      },
      colors: {
        teal: {
          700: '#0F766E',
          800: '#0C5F58',
        },
        ink: '#0F2420',
        panel: '#1C3832',
        surface: '#F1F5F4',
      },
    },
  },
  plugins: [],
};
