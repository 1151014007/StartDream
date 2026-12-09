/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#0a0c11', 900: '#0e1118', 850: '#12151e', 800: '#161a24', 750: '#1a1f2c', 700: '#202636', 600: '#2a3145' },
        line: '#232838',
        accent: { DEFAULT: '#8b7cff', soft: '#a78bfa', dim: '#6d5ef0' },
        gold: '#f5c542',
      },
      fontFamily: { sans: ['Inter', 'PingFang SC', 'Microsoft YaHei', 'system-ui', 'sans-serif'] },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,.4), 0 8px 24px rgba(0,0,0,.35)',
        lift: '0 2px 4px rgba(0,0,0,.4), 0 16px 40px rgba(0,0,0,.5)',
        glow: '0 0 0 3px rgba(139,124,255,.22)',
      },
    },
  },
  plugins: [],
}
