const v = (n) => `rgb(var(--${n}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { bg: v('bg'), card: v('card'), ink: v('ink'), mute: v('mute'), line: v('line'), accent: { DEFAULT: '#f59e0b', dark: '#ea580c' } },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], display: ['"Playfair Display"', 'Georgia', 'serif'] },
    },
  },
  plugins: [],
}
