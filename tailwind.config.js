// tailwind.config.js
module.exports = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './app/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(150, 80%, 40%)', // neon green
        background: 'hsl(210, 10%, 12%)', // dark background
        surface: 'hsla(210, 10%, 20%, 0.8)', // glassmorphism surface
      },
      backdropBlur: {
        xs: '4px',
        sm: '8px',
      },
    },
  },
  plugins: [],
};
