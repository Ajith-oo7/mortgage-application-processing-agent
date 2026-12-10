/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      colors: {
        ivory: {
          50: '#FDFCF8',
          100: '#FAF7F0',
          200: '#F4EFE3',
          300: '#ECE4D2',
        },
        champagne: {
          50: '#FBF7EE',
          100: '#F5EDD9',
          200: '#EADFC0',
          300: '#DCC894',
          400: '#CDB26E',
          500: '#BD9C4E',
          600: '#A5843D',
          700: '#866A32',
          800: '#6B5429',
          900: '#524020',
        },
        sage: {
          50: '#F4F6F1',
          100: '#E7EBDF',
          200: '#D1D9C3',
          300: '#B3C09C',
          400: '#94A578',
          500: '#7A8C5E',
          600: '#5F6F49',
          700: '#4C5939',
          800: '#3E4830',
          900: '#333B29',
        },
      },
    },
  },
  plugins: [],
};
