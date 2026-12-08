import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Loader2, Search } from 'lucide-react'
import api, { errMsg, fmtDate, money } from '../../services/api'
import { Empty, Modal, StatusBadge } from '../../components/ui'

export default function CustomerManagement() {
  const [list, setList] = useState<any[] | null>(null)
  const [q, setQ] = useState('')
  const [detail, setDetail] = useState<any>(null)
  useEffect(() => { const t = setTimeout(() => api.get('/admin/customers', { params: { q: q || undefined } }).then((r) => setList(r.data)).catch((e) => toast.error(errMsg(e))), 250); return () => clearTimeout(t) }, [q])
  const open = (id: number) => api.get(`/admin/customers/${id}`).then((r) => setDetail(r.data)).catch((e) => toast.error(errMsg(e)))
  return (
    <div className="space-y-6">
      <div><h1 className="h-display text-3xl">Customers</h1><p className="text-sm text-mute">{list?.length ?? '…'} registered</p></div>
      <div className="relative max-w-sm"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mute" /><input className="input !pl-10" placeholder="Search name, email, phone…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {!list ? <Loader2 className="animate-spin text-accent" /> : list.length === 0 ? <Empty title="No customers found" /> : (
        <div className="card overflow-x-auto"><table className="w-full min-w-[700px] text-sm"><thead><tr className="border-b border-line/10 text-left text-xs uppercase text-mute"><th className="px-4 py-3">Customer</th><th>Phone</th><th>Joined</th><th>Orders</th><th>Spent</th><th className="pr-4 text-right">Details</th></tr></thead>
          <tbody>{list.map((c) => <tr key={c.id} className="border-b border-line/5 last:border-0"><td className="px-4 py-3"><div className="font-medium">{c.full_name}</div><div className="text-xs text-mute">{c.email}</div></td><td className="text-mute">{c.phone || '—'}</td><td className="text-mute">{fmtDate(c.created_at)}</td><td>{c.order_count}</td><td className="font-semibold">{money(c.total_spent)}</td><td className="pr-4 text-right"><button onClick={() => open(c.id)} className="btn-ghost !px-3 !py-1.5">View</button></td></tr>)}</tbody></table></div>
      )}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail?.user.full_name || ''} wide>
        {detail && <div className="space-y-4 text-sm"><div className="text-mute">{detail.user.email} · {detail.user.phone || 'no phone'} · joined {fmtDate(detail.user.created_at)}</div>
          <h4 className="font-semibold">Order history ({detail.orders.length})</h4>
          {detail.orders.length === 0 ? <p className="text-mute">No orders yet.</p> : <div className="space-y-2">{detail.orders.map((o: any) => <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/10 p-3"><div><span className="font-mono text-accent">{o.order_number}</span><div className="text-xs text-mute">{fmtDate(o.created_at)} · {o.items.map((i: any) => `${i.quantity}× ${i.item_name}`).join(', ')}</div></div><div className="flex items-center gap-3"><b>{money(o.total)}</b><StatusBadge status={o.status} /></div></div>)}</div>}</div>}
      </Modal>
    </div>
  )
}
