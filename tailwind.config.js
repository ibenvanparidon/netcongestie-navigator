/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./public/index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0B2447',
        'primary-light': '#19376D',
        accent: '#F4840A',
        'accent-hover': '#d97208',
        background: '#F7F8FA',
        surface: '#FFFFFF',
        text: '#1A1A2E',
        'text-muted': '#6B7280',
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
      },
      boxShadow: {
        card: '0 2px 16px rgba(11, 36, 71, 0.08)',
        'card-hover': '0 6px 24px rgba(11, 36, 71, 0.14)',
        button: '0 4px 14px rgba(244, 132, 10, 0.35)',
      },
    },
  },
  plugins: [],
}
