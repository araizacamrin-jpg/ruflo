/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        shopify: {
          green: '#008060',
          'green-dark': '#004c3f',
          'green-light': '#e3f1ee',
        },
      },
    },
  },
  plugins: [],
};
