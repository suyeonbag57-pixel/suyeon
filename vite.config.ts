import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages는 https://계정이름.github.io/suyeon/ 처럼 하위 경로에서 서비스되므로
// base 경로를 붙여야 CSS와 JS를 제대로 불러온다.
// Vercel은 루트에서 서비스되므로 '/' 를 그대로 쓴다.
// (GitHub Actions에서만 GITHUB_PAGES=true 를 넣어준다)
const base = process.env.GITHUB_PAGES ? '/suyeon/' : '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react()],
})
