import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'sans-serif'],
      },
      colors: {
        canvas: '#111827',
        card: '#1F2937',
        surface: '#273244',
        lime: {
          50: '#f7fee7',
          100: '#ecfccb',
          200: '#d9f99d',
          300: '#bef264',
          400: '#a3e635',
          500: '#84cc16',
          600: '#65a30d',
          700: '#4d7c0f',
        },
      },
      boxShadow: {
        glow: '0 0 24px rgba(163, 230, 53, 0.18)',
        card: '0 8px 30px rgba(0, 0, 0, 0.22)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'wave': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'pop': {
          '0%': { transform: 'scale(.6)', opacity: '0' },
          '60%': { transform: 'scale(1.08)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        'fade-in': 'fade-in .45s ease-out both',
        'scale-in': 'scale-in .25s ease-out both',
        'slide-up': 'slide-up .55s ease-out both',
        'wave': 'wave 1.8s ease-in-out infinite',
        'pop': 'pop .5s cubic-bezier(.34,1.56,.64,1) both',
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    logs: false,
    themes: [
      {
        fitpilot: {
          primary: '#A3E635',
          'primary-content': '#111827',
          secondary: '#84cc16',
          accent: '#38bdf8',
          neutral: '#273244',
          'base-100': '#111827',
          'base-200': '#1F2937',
          'base-300': '#273244',
          'base-content': '#F9FAFB',
          info: '#38bdf8',
          success: '#4ade80',
          warning: '#fbbf24',
          error: '#f87171',
          '--rounded-box': '1rem',
          '--rounded-btn': '0.75rem',
        },
      },
      {
        lightfit: {
          primary: '#65a30d',
          'primary-content': '#ffffff',
          secondary: '#84cc16',
          accent: '#0284c7',
          neutral: '#334155',
          'base-100': '#f8fafc',
          'base-200': '#eef2f7',
          'base-300': '#dfe6ee',
          'base-content': '#111827',
          info: '#0284c7',
          success: '#16a34a',
          warning: '#d97706',
          error: '#dc2626',
          '--rounded-box': '1rem',
          '--rounded-btn': '0.75rem',
        },
      },
    ],
  },
};
