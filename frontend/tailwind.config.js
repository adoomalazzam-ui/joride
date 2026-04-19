/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        arabic: ['Cairo', 'Tajawal', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#eef3ff',
          100: '#dce8ff',
          200: '#c0d2ff',
          300: '#95b3ff',
          400: '#6289ff',
          500: '#3f5ef8',
          600: '#2d3ded',
          700: '#242fd5',
          800: '#2229ab',
          900: '#212887',
        },
        surface: {
          50:  '#f8f9fc',
          100: '#f1f3f9',
          200: '#e3e8f5',
          300: '#c8d0e7',
          400: '#9aaac9',
          500: '#7488b0',
          600: '#5a6d96',
          700: '#495a7c',
          800: '#3d4c68',
          900: '#0f1628',
          950: '#080e1b',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
};
