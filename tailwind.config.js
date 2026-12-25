/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EEF0FF',
          100: '#E0E3FF',
          200: '#C7CEFF',
          300: '#A5B0FE',
          400: '#818CF8',
          500: '#6366F1',
          600: '#4F46E5', // Primary brand color
          700: '#4338CA',
          800: '#3730A3',
          900: '#312E81',
        },
        paper: {
          light: '#FFFEF8',
          bg: '#FBF7EE',
          border: '#E3DCCB',
          line: '#DCE6F5',
        },
        surface: {
          bg: '#F8F9FC',
          card: '#FFFFFF',
          border: '#E5E8F0',
          divider: '#EEF0F5',
        },
        slate: {
          850: '#151F32',
        }
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Thai"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        handwriting: ['Caveat', 'cursive'],
      },
    },
  },
  plugins: [],
};
