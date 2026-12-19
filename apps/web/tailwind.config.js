/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          700: '#16295a',
          800: '#0f1d3d',
          900: '#0a1428',
          950: '#050b1c',
        },
      },
      fontFamily: {
        sans: [
          '"Segoe UI"',
          'Tahoma',
          '"Noto Kufi Arabic"',
          '"Noto Naskh Arabic"',
          'system-ui',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
