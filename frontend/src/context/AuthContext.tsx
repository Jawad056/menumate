import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import toast from 'react-hot-toast'
import api, { errMsg } from '../services/api'
import { User } from '../types'

const Ctx = createContext<any>(null)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(!!localStorage.getItem('mm_token'))
  const [favs, setFavs] = useState<number[]>([])

  const loadFavs = () => api.get('/users/me/favorites').then((r) => setFavs(r.data.map((i: any) => i.id))).catch(() => {})
  useEffect(() => {
    if (!localStorage.getItem('mm_token')) return
    api.get('/auth/me').then((r) => { setUser(r.data); loadFavs() })
      .catch(() => localStorage.removeItem('mm_token')).finally(() => setLoading(false))
  }, [])

  const finish = (d: any): User => { localStorage.setItem('mm_token', d.access_token); setUser(d.user); loadFavs(); return d.user }
  const login = async (email: string, password: string, admin = false) =>
    finish((await api.post(admin ? '/auth/admin-login' : '/auth/login', { email, password })).data)
  const register = async (body: any) => finish((await api.post('/auth/register', body)).data)
  const logout = () => { localStorage.removeItem('mm_token'); setUser(null); setFavs([]) }
  const toggleFav = async (id: number) => {
    if (!user) return toast.error('Please log in to save favourites')
    const has = favs.includes(id)
    try {
      if (has) await api.delete(`/users/me/favorites/${id}`)
      else await api.post(`/users/me/favorites/${id}`)
      setFavs(has ? favs.filter((x) => x !== id) : [...favs, id])
      toast.success(has ? 'Removed from favourites' : 'Saved to favourites')
    } catch (e) { toast.error(errMsg(e)) }
  }
  return <Ctx.Provider value={{ user, setUser, loading, favs, login, register, logout, toggleFav }}>{children}</Ctx.Provider>
}
