import axios from 'axios'

export const API_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:8000'
export const WHATSAPP: string = import.meta.env.VITE_WHATSAPP_NUMBER || '923001234567'

const api = axios.create({ baseURL: `${API_URL}/api` })
api.interceptors.request.use((c) => {
  const t = localStorage.getItem('mm_token')
  if (t) c.headers.Authorization = `Bearer ${t}`
  return c
})

export const imgUrl = (p?: string | null) => (!p ? '' : p.startsWith('http') ? p : API_URL + p)
export const money = (n: number) => 'Rs. ' + Math.round(n).toLocaleString('en-PK')
export const fmtDate = (s: string) => new Date(s + (s.endsWith('Z') ? '' : 'Z')).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })
export const errMsg = (e: any): string => {
  const d = e?.response?.data?.detail
  if (typeof d === 'string') return d
  if (Array.isArray(d)) return d.map((x) => x.msg).join(', ')
  if (e?.code === 'ERR_NETWORK') return 'Cannot reach the server. Is the backend running?'
  return 'Something went wrong'
}
export default api
