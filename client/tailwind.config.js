/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        espresso: '#1B0D0B',
        mahogany: '#2A1512',
        'mahogany-dark': '#23110E',
        'mahogany-light': '#3B1F1B',
        cream: '#F7F3EF',
        muted: '#C7B8B0',
        copper: '#D98252',
        'copper-hover': '#E59466',
        peach: '#F4A477'
      }
    }
  },
  plugins: []
};
