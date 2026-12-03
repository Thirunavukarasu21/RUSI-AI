/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        terracotta: '#E87A5D',
        mango: '#FFC107',
        sage: '#A5D6A7',
        cream: '#FDF8F2',
        charcoal: '#3C3C3C',
      },
      backgroundSize: {
        'size-200': '200% 100%',
      },
      backgroundPosition: {
        'pos-0': '0% 0%',
        'pos-100': '100% 0%',
      },
    },
  },
  plugins: [],
};
