import { useEffect, useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Banknote, Clock, ShoppingBag, UtensilsCrossed, Users } from 'lucide-react'
import api, { errMsg, fmtDate, money } from '../../services/api'
import { StatusBadge } from '../../components/ui'
import { Skeleton } from '../../components/Skeleton'

export default function Dashboard() {
  const [s, setS] = useState<any>(null)
  const [rev, setRev] = useState<any[]>([])
  const [pop, setPop] = useState<any[]>([])
  const [days, setDays] = useState(14)
  const [err, setErr] = useState('')
  useEffect(() => { Promise.all([api.get('/dashboard/stats'), api.get('/dashboard/popular')]).then(([a, b]) => { setS(a.data); setPop(b.data) }).catch((e) => setErr(errMsg(e))) }, [])
  useEffect(() => { api.get('/dashboard/revenue', { params: { days } }).then((r) => setRev(r.data)).catch(() => {}) }, [days])
  if (err) return <p className="text-red-400">{err}</p>
  if (!s) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>
  const cards = [[ShoppingBag, 'Total orders', s.total_orders], [Banknote, 'Total revenue', money(s.total_revenue)], [UtensilsCrossed, 'Menu items', s.total_menu_items], [Users, 'Customers', s.total_customers], [Clock, 'Pending orders', s.pending_orders]] as const
  const tip = { background: 'rgb(var(--card))', border: '1px solid rgb(var(--line) / .15)', borderRadius: 12, color: 'rgb(var(--ink))' }
  return (
    <div className="space-y-8">
      <div><h1 className="h-display text-3xl">Dashboard</h1><p className="text-sm text-mute">Live data from your database</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{cards.map(([I, l, v]) => <div key={l} className="card p-5"><div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent"><I size={20} /></div><div className="text-2xl font-bold">{v}</div><div className="text-xs text-mute">{l}</div></div>)}</div>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="card p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Revenue</h2><select value={days} onChange={(e) => setDays(+e.target.value)} className="input !w-auto !py-1.5"><option value={7}>7 days</option><option value={14}>14 days</option><option value={30}>30 days</option></select></div>
          <div className="h-72"><ResponsiveContainer><AreaChart data={rev}><defs><linearGradient id="rv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f59e0b" stopOpacity={0.5} /><stop offset="1" stopColor="#f59e0b" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgb(148 163 184 / .15)" /><XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} /><YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => (v >= 1000 ? v / 1000 + 'k' : v)} />
            <Tooltip contentStyle={tip} formatter={(v: any) => [money(v), 'Revenue']} /><Area type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={2.5} fill="url(#rv)" /></AreaChart></ResponsiveContainer></div>
        </div>
        <div className="card p-6"><h2 className="mb-4 font-semibold">Most popular dishes</h2>
          {pop.length === 0 ? <p className="text-sm text-mute">No orders yet.</p> : <div className="h-72"><ResponsiveContainer><BarChart data={pop} layout="vertical" margin={{ left: 10 }}><XAxis type="number" hide /><YAxis type="category" dataKey="name" width={110} tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} /><Tooltip contentStyle={tip} cursor={{ fill: 'rgb(148 163 184 / .1)' }} formatter={(v: any) => [v, 'Sold']} /><Bar dataKey="quantity" fill="#f59e0b" radius={[0, 8, 8, 0]} barSize={18} /></BarChart></ResponsiveContainer></div>}
        </div>
      </div>
      <div className="card overflow-hidden"><h2 className="p-6 pb-3 font-semibold">Recent orders</h2>
        <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm"><thead><tr className="border-b border-line/10 text-left text-xs uppercase text-mute"><th className="px-6 py-3">Order</th><th>Customer</th><th>Date</th><th>Total</th><th className="pr-6">Status</th></tr></thead>
          <tbody>{s.recent_orders.map((o: any) => <tr key={o.id} className="border-b border-line/5 last:border-0"><td className="px-6 py-3 font-mono text-accent">{o.order_number}</td><td>{o.customer_name}</td><td className="text-mute">{fmtDate(o.created_at)}</td><td className="font-semibold">{money(o.total)}</td><td className="pr-6"><StatusBadge status={o.status} /></td></tr>)}</tbody></table></div>
      </div>
    </div>
  )
}
