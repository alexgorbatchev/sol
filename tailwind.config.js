/** @type {import('tailwindcss').Config} */

module.exports = {
  content: ['./src/**/**.{tsx,ts}'],
  presets: [require('nativewind/preset')],
  theme: {
    minWidth: {
      10: '10px',
    },
    fontSize: {
      xxxs: 'var(--font-size-xxxs)',
      xxs: 'var(--font-size-xxs)',
      xs: 'var(--font-size-xs)',
      sm: 'var(--font-size-sm)',
      base: 'var(--font-size-base)',
      lg: 'var(--font-size-lg)',
      xl: 'var(--font-size-xl)',
      '2xl': 'var(--font-size-2xl)',
      '3xl': 'var(--font-size-3xl)',
      '4xl': 'var(--font-size-4xl)',
      '5xl': 'var(--font-size-5xl)',
      '6xl': 'var(--font-size-6xl)',
      '7xl': 'var(--font-size-7xl)',
      '8xl': 'var(--font-size-8xl)',
    },
    extend: {
      borderRadius: {
        xs: '1px',
        corner: '7px',
        xl: '14px',
      },
      spacing: {
        25: '108px',
        26: '112px',
      },
      colors: {
        darkWindowBorder: '#CCCCCC22',
        lightWindowBorder: '#FFFFFF',
        lightHighlight: 'rgba(0, 0, 0, .1)',
        darkHighlight: 'rgba(255, 255, 255, .07)',
        darkBorder: 'rgba(255, 255, 255, .1)',
        lightBorder: 'rgba(0, 0, 0, .1)',
        subBgDark: '#00000020',
        subBgLight: '#FFFFFF77',
        inputLight: '#00000010',
        inputDark: '#00000050',
        'accent-strong': 'rgb(var(--color-accent) / .80)',
        accent: 'rgb(var(--color-accent) / .50)',
        'accent-dark': 'rgb(var(--color-accent) / .14)',
      },
    },
  },
  plugins: [
    // Set default values on the `:root` element
    ({addBase}) =>
      addBase({
        ':root': {
          '--color-accent': '255 0 0',
          '--font-size-xxxs': '8px',
          '--font-size-xxs': '11px',
          '--font-size-xs': '12px',
          '--font-size-sm': '13px',
          '--font-size-base': '16px',
          '--font-size-lg': '18px',
          '--font-size-xl': '19px',
          '--font-size-2xl': '20px',
          '--font-size-3xl': '22px',
          '--font-size-4xl': '26px',
          '--font-size-5xl': '42px',
          '--font-size-6xl': '52px',
          '--font-size-7xl': '62px',
          '--font-size-8xl': '128px',
        },
      }),
  ],
}
