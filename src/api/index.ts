// HTTP 客户端（预留给真实后端）。
// TODO: Vc 接后端时，把 baseURL 改成 FastAPI 地址，并在需要处用 http 代替 mock.ts。
// 现在所有业务调用都走 src/api/mock.ts，http 仅保留实例，不直接被组件使用。
import axios from 'axios'

export const http = axios.create({
  // TODO: 替换为真实后端地址，例如 http://localhost:8000
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: 30000,
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('stardream.token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export * from './mock'
