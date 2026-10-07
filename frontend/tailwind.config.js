/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        civic: {
          navy: {
            950: '#07111e',
            900: '#0a192f',
            800: '#0f2744',
            700: '#1e3a8a',
            600: '#2563eb',
            100: '#e0e7ff',
            50: '#eef2ff',
          },
          teal: {
            700: '#0f766e',
            600: '#0d9488',
            500: '#14b8a6',
            100: '#ccfbf1',
            50: '#f0fdfa',
          },
          surface: {
            canvas: '#f8fafc',
            card: '#ffffff',
            muted: '#f1f5f9',
            hover: '#f8fafc',
          },
          border: {
            subtle: '#e2e8f0',
            strong: '#cbd5e1',
          },
          critical: {
            50: '#fef2f2',
            100: '#fee2e2',
            200: '#fecaca',
            600: '#dc2626',
            700: '#b91c1c',
          },
          high: {
            50: '#fff7ed',
            100: '#ffedd5',
            200: '#fed7aa',
            600: '#ea580c',
            700: '#c2410c',
          },
          medium: {
            50: '#fffbeb',
            100: '#fef3c7',
            200: '#fde68a',
            600: '#d97706',
            700: '#b45309',
          },
          low: {
            50: '#f0fdf4',
            100: '#dcfce7',
            200: '#bbf7d0',
            600: '#16a34a',
            700: '#15803d',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        subtle: '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
        elevated: '0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
      }
    },
  },
  plugins: [],
}
