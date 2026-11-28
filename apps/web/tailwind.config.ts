import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--tk-bg-canvas)',
        surface: {
          DEFAULT: 'var(--tk-bg-surface)',
          elevated: 'var(--tk-bg-elevated)',
          hover: 'var(--tk-bg-hover)',
          input: 'var(--tk-bg-input)',
        },
        gold: {
          DEFAULT: 'var(--tk-gold)',
          bright: 'var(--tk-gold-bright)',
          muted: 'var(--tk-gold-muted)',
          subtle: 'var(--tk-gold-subtle)',
        },
        signal: {
          trade: 'var(--tk-signal-trade)',
          wait: 'var(--tk-signal-wait)',
          notrade: 'var(--tk-signal-notrade)',
          info: 'var(--tk-signal-info)',
        },
        border: {
          DEFAULT: 'var(--tk-border-subtle)',
          gold: 'var(--tk-border-gold)',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-jakarta)', 'var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        lg: '14px',
        md: '10px',
        sm: '8px',
      },
      boxShadow: {
        card: '0 12px 32px -12px rgba(0, 0, 0, 0.55)',
        gold: '0 0 24px -6px rgba(244, 184, 64, 0.25)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
