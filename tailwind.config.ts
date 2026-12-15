import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    '../../apps/web/**/*.{ts,tsx}',
    '../../apps/mobile/**/*.{ts,tsx}',
    '../../packages/ui/**/*.{ts,tsx}',
    '../../packages/shared/**/*.{ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        electric: '#1F5BFF',
        graphite: '#0B1220',
        amber: '#FFB020',
        light: '#F4F6FA',
        warmwhite: '#FBF6EC',
        error: '#D92D20',
      },
      fontFamily: {
        sans: ['var(--font-manrope)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'h1-desk': ['56px', { lineHeight: '60px', letterSpacing: '-0.02em' }],
        'h1-mob': ['34px', { lineHeight: '38px', letterSpacing: '-0.02em' }],
        'h2-desk': ['40px', { lineHeight: '52px', letterSpacing: '-0.02em' }],
        'h2-mob': ['26px', { lineHeight: '34px', letterSpacing: '-0.02em' }],
        'h3-desk': ['28px', { lineHeight: '36px' }],
        'h3-mob': ['22px', { lineHeight: '30px' }],
        'lead': ['18px', { lineHeight: '27px' }],
        'body': ['16px', { lineHeight: '24px' }],
        'body-lg': ['17px', { lineHeight: '26px' }],
        'caption': ['14px', { lineHeight: '20px' }],
      },
      spacing: {
        '8': '8px',
        '16': '16px',
        '24': '24px',
        '32': '32px',
        '40': '40px',
        '48': '48px',
        '56': '56px',
        '64': '64px',
        '80': '80px',
      },
      borderRadius: {
        'btn': '14px',
        'card': '20px',
        'input': '12px',
      },
      boxShadow: {
        'focus': '0 0 0 2px #1F5BFF',
      },
      container: {
        center: true,
        padding: {
          DEFAULT: '24px',
          lg: '80px',
        },
        screens: {
          sm: '640px',
          md: '768px',
          lg: '1024px',
          xl: '1200px',
          '2xl': '1440px',
        },
      },
    },
  },
  plugins: [],
}

export default config