import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import toast from 'react-hot-toast'
import api from '../services/api'
import { MenuItem } from '../types'

export interface CartLine { id: number; name: string; price: number; image?: string | null; quantity: number }
const Ctx = createContext<any>(null)
export const useCart = () => useContext(Ctx)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>(() => { try { return JSON.parse(localStorage.getItem('mm_cart') || '[]') } catch { return [] } })
  const [taxRate, setTaxRate] = useState(0.05)
  useEffect(() => localStorage.setItem('mm_cart', JSON.stringify(items)), [items])
  useEffect(() => { api.get('/orders/config').then((r) => setTaxRate(r.data.tax_rate)).catch(() => {}) }, [])

  const add = (m: MenuItem, qty = 1) => {
    if (!m.is_available) return toast.error('This item is currently unavailable')
    setItems((cur) => {
      const f = cur.find((i) => i.id === m.id)
      if (f) return cur.map((i) => (i.id === m.id ? { ...i, price: m.price, quantity: Math.min(50, i.quantity + qty) } : i))
      return [...cur, { id: m.id, name: m.name, price: m.price, image: m.image, quantity: qty }]
    })
    toast.success(`${m.name} added to cart`)
  }
  const setQty = (id: number, q: number) => setItems((c) => (q < 1 ? c.filter((i) => i.id !== id) : c.map((i) => (i.id === id ? { ...i, quantity: Math.min(50, q) } : i))))
  const remove = (id: number) => setItems((c) => c.filter((i) => i.id !== id))
  const clear = () => setItems([])
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const tax = Math.round(subtotal * taxRate * 100) / 100
  return <Ctx.Provider value={{ items, add, setQty, remove, clear, subtotal, tax, taxRate, total: subtotal + tax, count: items.reduce((s, i) => s + i.quantity, 0) }}>{children}</Ctx.Provider>
}
