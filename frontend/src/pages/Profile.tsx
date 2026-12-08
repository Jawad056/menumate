import { FormEvent, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { PackageOpen } from 'lucide-react'
import api, { errMsg, fmtDate, money } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Empty, Field, StatusBadge } from '../components/ui'
import { Skeleton } from '../components/Skeleton'
import { Order } from '../types'

export default function Profile() {
  const { user, setUser } = useAuth()
  const [f, setF] = useState({ full_name: user.full_name, phone: user.phone || '' })
  const [orders, setOrders] = useState<Order[] | null>(null)
  useEffect(() => { api.get('/orders/my').then((r) => setOrders(r.data)).catch((e) => { toast.error(errMsg(e)); setOrders([]) }) }, [])
  const save = async (e: FormEvent) => {
    e.preventDefault()
    try { const r = await api.put('/users/me', f); setUser(r.data); toast.success('Profile updated') } catch (err) { toast.error(errMsg(err)) }
  }
  return (
    <div className="container-x py-10">
      <h1 className="h-display text-4xl">My Account</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <form onSubmit={save} className="card h-fit space-y-4 p-6">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-accent text-2xl font-bold text-black">{user.full_name[0]}</div>
          <Field label="Full name"><input required minLength={2} className="input" value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></Field>
          <Field label="Email"><input disabled className="input opacity-60" value={user.email} /></Field>
          <Field label="Phone"><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
          <button className="btn-primary w-full">Save changes</button>
        </form>
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-xl font-semibold">Order history</h2>
          {orders === null ? <Skeleton className="h-40" /> : orders.length === 0 ? <Empty icon={<PackageOpen size={28} />} title="No orders yet" text="Your orders will appear here." action={<Link to="/menu" className="btn-primary">Order now</Link>} /> : (
            <div className="space-y-3">{orders.map((o) => (
              <Link key={o.id} to={`/track/${o.order_number}`} className="card flex flex-wrap items-center justify-between gap-3 p-4 transition hover:border-accent/40">
                <div><div className="font-mono font-semibold text-accent">{o.order_number}</div><div className="text-xs text-mute">{fmtDate(o.created_at)} · {o.items.length} item{o.items.length > 1 ? 's' : ''}</div></div>
                <div className="flex items-center gap-4"><span className="font-bold">{money(o.total)}</span><StatusBadge status={o.status} /></div>
              </Link>))}</div>
          )}
        </div>
      </div>
    </div>
  )
}
