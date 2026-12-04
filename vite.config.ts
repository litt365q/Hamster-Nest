import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 皇宫后端地址与 anon 公开钥（anon 本就是浏览器公开钥，RLS 才是安全门）
// CI secrets 未配置时回落到硬编码默认值，保证构建永远可部署
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://herculeswikibroswer.top'
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiAiSFMyNTYiLCAidHlwIjogIkpXVCJ9.eyJyb2xlIjogImFub24iLCAiaXNzIjogInN1cGFiYXNlIiwgImF1ZCI6ICJhdXRoZW50aWNhdGVkIiwgImlhdCI6IDE3OTYzNjc3NzYsICJleHAiOiA0OTQ5OTY3Nzc2fQ.XENRstaU8ayV2exFE_kw2G7QjbawRD_qEsUiWvy8cG8'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  base: process.env.VITE_BASE || (mode === 'production' ? '/Hamster-Nest/' : '/'),
  plugins: [react()],
  define: {
    'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(SUPABASE_URL),
    'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(SUPABASE_ANON_KEY),
  },
}))
