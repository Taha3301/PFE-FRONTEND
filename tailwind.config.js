/** @type {import('tailwindcss').Config} */
export default {
  content: [    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",],
  theme: {
    extend: {
      animation: {
        'fadeIn': 'fadeIn 0.5s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animationDelay: {
        '100': '100ms',
        '200': '200ms',
        '300': '300ms',
        '400': '400ms',
      }
    },
  },
  plugins: [
    function({ addUtilities, theme }) {
      const newUtilities = {}
      Object.entries(theme('animationDelay')).forEach(([key, value]) => {
        newUtilities[`.animation-delay-${key}`] = { animationDelay: value }
      })
      addUtilities(newUtilities)
    }
  ],
}

