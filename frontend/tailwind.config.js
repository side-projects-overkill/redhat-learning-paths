/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        'redhat': {
          50: '#fff1f1',
          100: '#ffe1e1',
          200: '#ffc7c7',
          300: '#ffa0a0',
          400: '#ff6b6b',
          500: '#ee0000',
          600: '#cc0000',
          700: '#aa0000',
          800: '#8b0000',
          900: '#660000',
        },
        'openshift': {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        }
      },
      fontFamily: {
        'redhat': ['Red Hat Display', 'Inter', 'system-ui', 'sans-serif'],
        'mono': ['Red Hat Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'redhat': '0 4px 6px -1px rgba(238, 0, 0, 0.1), 0 2px 4px -1px rgba(238, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}