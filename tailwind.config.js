import tailwindcssAnimate from 'tailwindcss-animate'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#0a0c11', 900: '#0e1118', 850: '#12151e', 800: '#161a24', 750: '#1a1f2c', 700: '#202636', 600: '#2a3145' },
        line: '#232838',
        /* 品牌紫（原 accent）：shadcn 的 accent 语义色另有其用（hover 底色 #2a2a2a），
           品牌紫改名 brand，全仓 bg-accent/text-accent/btn-accent 已批量改为 brand */
        brand: { DEFAULT: '#8b7cff', soft: '#a78bfa', dim: '#6d5ef0' },
        gold: '#f5c542',
        /* shadcn-vue 语义色：全部映射到 style.css 里的即梦深色 CSS 变量（Tailwind 3 写法；
           不要用 CLI 默认的亮色 oklch 值） */
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        primary: { DEFAULT: 'var(--primary)', foreground: 'var(--primary-foreground)' },
        secondary: { DEFAULT: 'var(--secondary)', foreground: 'var(--secondary-foreground)' },
        destructive: { DEFAULT: 'var(--destructive)', foreground: 'var(--destructive-foreground)' },
        muted: { DEFAULT: 'var(--muted)', foreground: 'var(--muted-foreground)' },
        accent: { DEFAULT: 'var(--accent)', foreground: 'var(--accent-foreground)' },
        popover: { DEFAULT: 'var(--popover)', foreground: 'var(--popover-foreground)' },
        card: { DEFAULT: 'var(--card)', foreground: 'var(--card-foreground)' },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: { sans: ['Inter', 'PingFang SC', 'Microsoft YaHei', 'system-ui', 'sans-serif'] },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,.4), 0 8px 24px rgba(0,0,0,.35)',
        lift: '0 2px 4px rgba(0,0,0,.4), 0 16px 40px rgba(0,0,0,.5)',
        glow: '0 0 0 3px rgba(139,124,255,.22)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
}
