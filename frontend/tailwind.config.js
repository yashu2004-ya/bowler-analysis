/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#F8FAFC',
        surface: '#FFFFFF',
        mint: {
          50: '#F5FBF7',
          100: '#E8F5EE',
          200: '#D1FAE5',
          300: '#A7F3D0',
        },
        emerald: {
          brand: '#047857',
          hover: '#065F46',
          dark: '#064E3B',
          light: '#D1FAE5',
        },
        forest: {
          DEFAULT: '#064E3B',
          deep: '#043427',
        },
        slate: {
          main: '#1E293B',
          secondary: '#64748B',
          border: '#E2E8F0',
        },
        risk: {
          low: '#166534',
          lowBg: '#DCFCE7',
          mod: '#92400E',
          modBg: '#FEF3C7',
          high: '#B91C1C',
          highBg: '#FEE2E2',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Manrope', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 10px -2px rgba(0, 0, 0, 0.04), 0 1px 4px -1px rgba(0, 0, 0, 0.02)',
        'card': '0 4px 20px -2px rgba(4, 120, 87, 0.05), 0 2px 6px -1px rgba(0, 0, 0, 0.02)',
        'elevated': '0 10px 30px -4px rgba(6, 78, 59, 0.08), 0 4px 10px -2px rgba(0, 0, 0, 0.03)',
      }
    },
  },
  plugins: [],
}
