/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Brand: deep market-green. Token names are kept so existing screens inherit the palette.
        primary: {
          50: '#eef6f2',
          100: '#d8ebe2',
          200: '#b2d6c5',
          300: '#82bba2',
          400: '#4f9a7b',
          500: '#1e6b52',
          600: '#175a45',
          700: '#12483a',
          800: '#0e3a2f',
          900: '#0a2a22',
        },
        // Neutrals carry a faint green cast so they sit with the brand instead of fighting it.
        surface: {
          50: '#f5f6f2',
          100: '#e8ebe5',
          200: '#d3d8cf',
          300: '#aab2a6',
          400: '#7d867a',
          500: '#566055',
          600: '#2b352f',
          700: '#12302b',
        },
        // Sun: used only for the voice action so it is always the most visible thing on screen.
        sun: {
          400: '#ffc83d',
          500: '#ffb81c',
          600: '#e69f00',
        },
        ink: '#12302b',
        success: '#1e8a5b',
        warning: '#b7791f',
        error: '#c2412d',
      },
      fontFamily: {
        sans: ['"Figtree Variable"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Bricolage Grotesque Variable"', '"Figtree Variable"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '0.625rem',
        lg: '0.875rem',
        xl: '1.125rem',
      },
      boxShadow: {
        card: '0 1px 0 rgba(18,48,43,.04)',
        modal: '0 24px 60px -12px rgba(18,48,43,.35)',
        nav: 'none',
        sun: '0 10px 24px -6px rgba(230,159,0,.55)',
      },
      keyframes: {
        ring: {
          '0%': { transform: 'scale(1)', opacity: '0.55' },
          '100%': { transform: 'scale(1.9)', opacity: '0' },
        },
      },
      animation: {
        ring: 'ring 1.6s ease-out infinite',
      },
    },
  },
  plugins: [],
};
