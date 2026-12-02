/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        purple: {
          deep: '#1A0A26',
          aubergine: '#120719',
          surface: '#1F0D2E',
          border: 'rgba(229, 201, 155, 0.18)',
        },
        gold: {
          champagne: '#E5C99B',
          light: '#F2DFBE',
          muted: '#9E8863',
          border: 'rgba(229, 201, 155, 0.25)',
        },
        ivory: {
          soft: '#F6F1E8',
          muted: '#E5DEC9',
        },
        mauve: {
          muted: '#8D7A91',
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Playfair Display', 'Georgia', 'serif'],
        cinzel: ['"Cinzel"', 'serif'],
        sans: ['"Inter"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      letterSpacing: {
        'luxury': '0.35em',
        'subtle': '0.18em',
      }
    },
  },
  plugins: [],
}
