/** Design tokens: Hybrid Premium. Brand palette is fixed; `deep` is a darker tonal step of Primary Teal. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#0F4C5C',                       // Primary Teal: dark sections, nav, headings
        deep: '#082F39',                        // tonal step of brand for cinematic backdrops
        accent: { DEFAULT: '#2A9D8F', strong: '#1E7F74', stronger: '#17695F' }, // Accent Teal: buttons, highlights
        canvas: '#F7F8F5',                      // Background
        ink: '#263238',                         // Graphite: body text
        muted: '#526068',                       // secondary text (AA on canvas)
        mint: '#CDEFEA',                        // Mint: surfaces, highlights
        paper: '#EAEEE8',
        line: '#D5DAD3',
        edge: '#7A8A90',
        danger: '#A3302A',
      },
      fontFamily: {
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs: ['0.8125rem', '1.25rem'],
        sm: ['0.9375rem', '1.45rem'],
        base: ['1.0625rem', '1.7rem'],
        lg: ['1.1875rem', '1.75rem'],
        xl: ['1.5rem', '2rem'],
        '2xl': ['1.875rem', '2.35rem'],
        '3xl': ['2.375rem', '2.85rem'],
        '4xl': ['3rem', '3.3rem'],
      },
      borderRadius: { none: '0', sm: '3px', DEFAULT: '6px', md: '6px', lg: '10px', full: '9999px' },
      boxShadow: {
        lift: '0 22px 44px -24px rgba(8,47,57,0.45)',
        soft: '0 1px 0 rgba(8,47,57,0.06), 0 12px 28px -20px rgba(8,47,57,0.35)',
      },
      transitionTimingFunction: { out: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
};
