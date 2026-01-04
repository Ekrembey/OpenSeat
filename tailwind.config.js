/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          start: '#7C3AED',
          end: '#F97316',
        },
        action: '#FFD700',
        background: '#0F172A',
        text: {
          primary: '#F8FAFC',
          secondary: '#94A3B8',
        },
      },
    },
  },
  plugins: [],
};

