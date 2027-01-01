/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0A1628',
          900: '#0F1F3A',
          800: '#172C50',
          700: '#213B66',
        },
        brand: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          500: '#2563EB',
          600: '#1D4ED8',
          700: '#1E40AF',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#F6F8FB',
          subtle: '#EEF2F7',
        },
        success: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          600: '#059669',
          700: '#047857',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 31, 58, 0.05), 0 8px 24px rgba(15, 31, 58, 0.04)',
        'card-hover': '0 4px 12px rgba(15, 31, 58, 0.08), 0 14px 32px rgba(15, 31, 58, 0.06)',
        nav: '0 1px 0 rgba(15, 31, 58, 0.06)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
      },
    },
  },
  plugins: [],
};
