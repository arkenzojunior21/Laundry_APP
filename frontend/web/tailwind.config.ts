import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Chingu Design Tokens (from REA analysis)
        tl: '#14939E',      // Teal primary
        'tl-light': '#7FE0EA', // Cyan light
        'tl-dark': '#0D6E77',  // Teal dark
        yl: '#FFD84D',      // Yellow accent
        'yl-dark': '#E6C200',  // Yellow dark
        r: '#7B5CE0',       // Purple accent
        'r-light': '#A78BFA',  // Purple light
        ink: '#0F172A',     // Primary text (slate-900)
        'ink-light': '#475569', // Secondary text (slate-600)
        'ink-lighter': '#94A3B8', // Muted text (slate-400)
        bg: '#F8FAFC',      // Page background (slate-50)
        card: '#FFFFFF',    // Card background
        border: '#E2E8F0',  // Border color (slate-200)
        success: '#16A34A', // Green (success)
        warning: '#D97706', // Amber (warning)
        danger: '#DC2626',  // Red (danger)
        info: '#2563EB',    // Blue (info)
      },
      fontFamily: {
        baloo: ['Baloo 2', 'system-ui', 'sans-serif'],
        sans: ['Baloo 2', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': ['4.5rem', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '800' }],
        'h1': ['3rem', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '700' }],
        'h2': ['2.25rem', { lineHeight: '1.25', fontWeight: '700' }],
        'h3': ['1.875rem', { lineHeight: '1.3', fontWeight: '600' }],
        'h4': ['1.5rem', { lineHeight: '1.35', fontWeight: '600' }],
        'body-lg': ['1.125rem', { lineHeight: '1.6', fontWeight: '500' }],
        'body': ['1rem', { lineHeight: '1.6', fontWeight: '500' }],
        'body-sm': ['0.875rem', { lineHeight: '1.5', fontWeight: '500' }],
        'caption': ['0.75rem', { lineHeight: '1.5', fontWeight: '500' }],
      },
      spacing: {
        'space-1': '0.25rem',
        'space-2': '0.5rem',
        'space-3': '0.75rem',
        'space-4': '1rem',
        'space-5': '1.25rem',
        'space-6': '1.5rem',
        'space-8': '2rem',
        'space-10': '2.5rem',
        'space-12': '3rem',
        'space-16': '4rem',
        'space-20': '5rem',
        'space-24': '6rem',
      },
      borderRadius: {
        'radius-sm': '0.375rem',   // 6px
        'radius-md': '0.5rem',     // 8px
        'radius-lg': '0.75rem',    // 12px
        'radius-xl': '1rem',       // 16px
        'radius-2xl': '1.5rem',    // 24px
        'radius-full': '9999px',   // pill
      },
      boxShadow: {
        'shadow-sm': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'shadow': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'shadow-md': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        'shadow-lg': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        'shadow-xl': '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        'shadow-chingu': '0 4px 20px -4px rgb(20 147 158 / 0.3), 0 2px 8px -2px rgb(20 147 158 / 0.15)',
      },
      transitionTimingFunction: {
        'ease-chingu': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'ease-bounce': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      },
      transitionDuration: {
        'fast': '150ms',
        'normal': '200ms',
        'slow': '300ms',
      },
      container: {
        center: true,
        padding: {
          DEFAULT: '1rem',
          sm: '1.5rem',
          lg: '2rem',
          xl: '2.5rem',
          '2xl': '3rem',
        },
        screens: {
          sm: '640px',
          md: '768px',
          lg: '1024px',
          xl: '1280px',
          '2xl': '1400px',
        },
      },
    },
  },
  plugins: [],
}

export default config