import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class', // enable class-based dark mode
  content: [
    "./app/**/*.{ts,tsx,js,jsx}",      // include all App Router files
    "./components/**/*.{ts,tsx,js,jsx}" // include components
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

export default config
