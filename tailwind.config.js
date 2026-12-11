/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#060b18',
          900: '#0a1122',
          850: '#0d1730',
          800: '#111d3a',
          700: '#1a2a4f',
          600: '#243765',
        },
        peacock: {
          500: '#0e7490',
          400: '#0891b2',
          300: '#22d3ee',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(2, 12, 27, 0.45)',
        'glow-cyan': '0 0 24px rgba(34, 211, 238, 0.25)',
      },
    },
  },
  plugins: [],
};
