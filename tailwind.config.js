/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'quiz-bg': 'var(--quiz-bg-color)',
        'quiz-primary': 'var(--quiz-primary-color)',
        'quiz-accent': 'var(--quiz-accent-color)',
        sweet: 'rgb(var(--quiz-sweet-rgb) / <alpha-value>)',
        trick: 'rgb(var(--quiz-trick-rgb) / <alpha-value>)',
      },
      fontFamily: {
        quiz: 'var(--quiz-font-family)',
        heading: ['Rubik', 'system-ui', 'sans-serif'],
        // шрифт заголовков задаётся темой квиза (theme.headingFont)
        spooky: 'var(--quiz-heading-font)',
      },
    },
  },
  plugins: [],
}
