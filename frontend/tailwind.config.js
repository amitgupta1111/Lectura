/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F4F0E8',
        'brutal-purple': '#7257F5',
        'brutal-yellow': '#FFE66D',
        'brutal-mint': '#B8F2D0',
        'brutal-coral': '#FF8A80',
        'brutal-black': '#171717',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'brutal-sm': '2px 2px 0px #171717',
        brutal: '4px 4px 0px #171717',
        'brutal-lg': '6px 6px 0px #171717',
      },
    },
  },
  plugins: [],
};
