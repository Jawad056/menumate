import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Loader2, Search } from 'lucide-react'
import api, { errMsg, fmtDate, money } from '../../services/api'
import { Empty, Modal, StatusBadge } from '../../components/ui'
import { Order, STATUSES } from '../../types'

export default function OrderManagement() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('All')
  const [sel, setSel] = useState<Order | null>(null)
  const load = () => api.get('/admin/orders', { params: { q: q || undefined, status } }).then((r) => setOrders(r.data)).catch((e) => toast.error(errMsg(e)))
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t) }, [q, status])
  const setSt = async (o: Order, s: string) => {
    try { const r = await api.patch(`/admin/orders/${o.id}/status`, { status: s }); setSel(r.data); toast.success(`Order marked ${s}`); load() } catch (e) { toast.error(errMsg(e)) }
  }
  return (
    <div className="space-y-6">
      <div><h1 className="h-display text-3xl">Orders</h1><p className="text-sm text-mute">{orders?.length ?? '…'} orders</p></div>
      <div className="flex flex-col gap-3 sm:flex-row"><div className="relative flex-1 sm:max-w-sm"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mute" /><input className="input !pl-10" placeholder="Order #, name, phone, email…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input sm:w-48" value={status} onChange={(e) => setStatus(e.target.value)}><option>All</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
      {!orders ? <Loader2 className="animate-spin text-accent" /> : orders.length === 0 ? <Empty title="No orders match" /> : (
        <div className="card overflow-x-auto"><table className="w-full min-w-[760px] text-sm"><thead><tr className="border-b border-line/10 text-left text-xs uppercase text-mute"><th className="px-4 py-3">Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th className="pr-4 text-right">Action</th></tr></thead>
          <tbody>{orders.map((o) => <tr key={o.id} className="border-b border-line/5 last:border-0"><td className="px-4 py-3 font-mono text-accent">{o.order_number}</td><td>{o.customer_name}<div className="text-xs text-mute">{o.phone}</div></td><td className="text-mute">{fmtDate(o.created_at)}</td><td className="font-semibold">{money(o.total)}</td><td><StatusBadge status={o.status} /></td><td className="pr-4 text-right"><button onClick={() => setSel(o)} className="btn-ghost !px-3 !py-1.5">View</button></td></tr>)}</tbody></table></div>
      )}
      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? `Order ${sel.order_number}` : ''} wide>
        {sel && <div className="space-y-5 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-3"><StatusBadge status={sel.status} /><span className="text-mute">{fmtDate(sel.created_at)}</span></div>
          <div className="grid gap-4 sm:grid-cols-2"><div><div className="label">Customer</div>{sel.customer_name}<br /><span className="text-mute">{sel.phone}<br />{sel.email}</span></div><div><div className="label">Address</div>{sel.delivery_address}{sel.notes && <p className="mt-2 text-mute">Note: {sel.notes}</p>}</div></div>
          <table className="w-full"><tbody>{sel.items.map((i) => <tr key={i.id} className="border-b border-line/5"><td className="py-2">{i.quantity} × {i.item_name}</td><td className="py-2 text-right">{money(i.subtotal)}</td></tr>)}</tbody></table>
          <div className="ml-auto max-w-[220px] space-y-1"><div className="flex justify-between text-mute"><span>Subtotal</span><span>{money(sel.subtotal)}</span></div><div className="flex justify-between text-mute"><span>Tax</span><span>{money(sel.tax)}</span></div><div className="flex justify-between text-base font-bold"><span>Total</span><span className="text-accent">{money(sel.total)}</span></div></div>
          <div><div className="label">Update status</div><div className="flex flex-wrap gap-2">{STATUSES.map((s) => <button key={s} disabled={s === sel.status} onClick={() => setSt(sel, s)} className={s === 'Cancelled' ? 'btn-danger !py-1.5' : s === sel.status ? 'btn-primary !py-1.5' : 'btn-ghost !py-1.5'}>{s === 'Cancelled' ? 'Cancel order' : s}</button>)}</div></div>
        </div>}
      </Modal>
    </div>
  )
}
