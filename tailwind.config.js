/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        viewly: {
          bg: '#15151a',
          card: '#1e1e26',
          accent: '#6d5bff',
          accentLight: '#8a7bff',
        },
      },
    },
  },
  plugins: [],
};
