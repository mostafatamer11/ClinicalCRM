/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#f7f9fb',
        surface: {
          'container-low': '#f2f4f6',
          'container-lowest': '#ffffff',
          'bright': '#f7f9fb',
          'container-high': '#e6e8ea',
          'container-highest': '#e0e3e5',
        },
        primary: {
          DEFAULT: '#00647c',
          container: '#007f9d',
          light: 'rgba(0, 100, 124, 0.12)',
          focus: 'rgba(0, 100, 124, 0.20)',
        },
        secondary: {
          DEFAULT: '#54647a',
          container: '#d3e5f5',
        },
        tertiary: {
          DEFAULT: '#00685f',
          light: 'rgba(0, 104, 95, 0.12)',
        },
        error: {
          DEFAULT: '#ba1a1a',
          container: '#f2b8b5',
          light: 'rgba(242, 184, 181, 0.30)',
        },
        warning: {
          DEFAULT: '#7d5800',
          light: 'rgba(125, 88, 0, 0.12)',
        },
        'on-surface': {
          DEFAULT: '#191c1e',
          variant: '#3e484d',
        },
        'on-secondary-container': '#54647a',
        'on-tertiary': '#00685f',
        'on-error': '#8c1c1c',
        outline: {
          DEFAULT: '#bdc8ce',
          variant: '#bdc8ce',
          ghost: 'rgba(189, 200, 206, 0.15)',
        },
        muted: '#3e484d',
      },
      spacing: {
        '1': '0.25rem',
        '2': '0.5rem',
        '3': '0.75rem',
        '4': '1rem',
        '5': '1.25rem',
        '6': '1.5rem',
        '8': '2rem',
        '10': '2.5rem',
        '12': '4rem',
        '16': '5.5rem',
      },
      borderRadius: {
        'sm': '0.375rem',
        'md': '0.5rem',
        'lg': '0.625rem',
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'ambient': '0 8px 32px rgba(25, 28, 30, 0.06)',
        'ambient-sm': '0 4px 16px rgba(25, 28, 30, 0.04)',
        'ambient-lg': '0 16px 48px rgba(25, 28, 30, 0.08)',
      },
      fontFamily: {
        display: ['Manrope', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        body: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['3.5rem', { lineHeight: '1.1' }],
        'display-md': ['2.5rem', { lineHeight: '1.1' }],
        'headline-lg': ['2rem', { lineHeight: '1.3' }],
        'headline-sm': ['1.5rem', { lineHeight: '1.3' }],
        'title-lg': ['1.25rem', { lineHeight: '1.5' }],
        'title-md': ['1.125rem', { lineHeight: '1.5' }],
        'body-lg': ['1.125rem', { lineHeight: '1.5' }],
        'body-md': ['1rem', { lineHeight: '1.5' }],
        'body-sm': ['0.875rem', { lineHeight: '1.5' }],
        'label-lg': ['0.875rem', { lineHeight: '1.5' }],
        'label-md': ['0.75rem', { lineHeight: '1.5' }],
      },
      transitionDuration: {
        'fast': '150ms',
        'base': '200ms',
        'slow': '300ms',
      },
      width: {
        'sidebar': '280px',
      },
      inset: {
        'sidebar': '280px',
      },
    },
  },
  plugins: [],
}
