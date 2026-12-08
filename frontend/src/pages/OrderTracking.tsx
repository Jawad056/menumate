import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Check, ChefHat, ClipboardCheck, PackageCheck, Printer, Search, Timer, Truck, XCircle } from 'lucide-react'
import api, { errMsg, fmtDate, money } from '../services/api'
import { Logo, StatusBadge } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { Order } from '../types'

const STEPS = [['Pending', Timer], ['Confirmed', ClipboardCheck], ['Preparing', ChefHat], ['Ready', PackageCheck], ['Delivered', Truck]] as const

export default function OrderTracking() {
  const { orderNumber } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const [num, setNum] = useState(orderNumber || '')
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    if (!orderNumber) return
    api.get(`/orders/track/${orderNumber}`).then((r) => { setOrder(r.data); setError('') }).catch((e) => { setOrder(null); setError(errMsg(e)) })
  }, [orderNumber])
  useEffect(() => { setOrder(null); load(); const t = setInterval(load, 15000); return () => clearInterval(t) }, [load])

  const submit = (e: FormEvent) => { e.preventDefault(); num.trim() && nav(`/track/${num.trim().toUpperCase()}`) }
  const cancel = async () => {
    if (!order || !confirm('Cancel this order?')) return
    try { const r = await api.post(`/orders/${order.order_number}/cancel`); setOrder(r.data); toast.success('Order cancelled') } catch (e) { toast.error(errMsg(e)) }
  }
  const idx = order ? STEPS.findIndex(([s]) => s === order.status) : -1
  return (
    <div className="container-x max-w-4xl py-10">
      <h1 className="h-display text-4xl no-print">Track your order</h1>
      <form onSubmit={submit} className="no-print mt-6 flex gap-3"><div className="relative flex-1"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-mute" /><input className="input !pl-11 uppercase" placeholder="Order number e.g. MM-261208-AB12C" value={num} onChange={(e) => setNum(e.target.value)} /></div><button className="btn-primary">Track</button></form>
      {error && <p className="no-print mt-6 rounded-xl bg-red-500/10 p-4 text-sm text-red-400">{error}</p>}
      {order && (
        <div className="print-area card mt-8 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><div className="hidden print:block mb-3"><Logo /></div><p className="text-xs uppercase tracking-widest text-mute">Order number</p><h2 className="font-mono text-2xl font-bold text-accent">{order.order_number}</h2><p className="mt-1 text-sm text-mute">{fmtDate(order.created_at)}</p></div>
            <StatusBadge status={order.status} />
          </div>
          <div className="no-print my-8">
            {order.status === 'Cancelled' ? <div className="flex items-center gap-3 rounded-xl bg-red-500/10 p-4 text-red-400"><XCircle />This order was cancelled.</div> : (
              <div className="flex items-start">
                {STEPS.map(([s, I], i) => (
                  <div key={s} className="flex flex-1 flex-col items-center text-center">
                    <div className="flex w-full items-center"><div className={`h-1 flex-1 ${i === 0 ? 'opacity-0' : i <= idx ? 'bg-accent' : 'bg-line/10'}`} />
                      <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 transition ${i < idx ? 'border-accent bg-accent text-black' : i === idx ? 'border-accent text-accent ring-4 ring-accent/20' : 'border-line/15 text-mute'}`}>{i < idx ? <Check size={18} /> : <I size={18} />}</div>
                      <div className={`h-1 flex-1 ${i === STEPS.length - 1 ? 'opacity-0' : i < idx ? 'bg-accent' : 'bg-line/10'}`} /></div>
                    <span className={`mt-2 text-xs ${i <= idx ? 'font-semibold' : 'text-mute'}`}>{s}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="mt-6 grid gap-6 text-sm sm:grid-cols-2">
            <div><h3 className="label">Deliver to</h3><p className="font-medium">{order.customer_name}</p><p className="text-mute">{order.phone}</p><p className="text-mute">{order.delivery_address}</p></div>
            <div><h3 className="label">Payment</h3><p className="font-medium">{order.payment_method}</p>{order.notes && <><h3 className="label mt-3">Notes</h3><p className="text-mute">{order.notes}</p></>}</div>
          </div>
          <table className="mt-6 w-full text-sm"><thead><tr className="border-b border-line/10 text-left text-xs uppercase text-mute"><th className="py-2">Item</th><th className="py-2 text-center">Qty</th><th className="py-2 text-right">Price</th><th className="py-2 text-right">Total</th></tr></thead>
            <tbody>{order.items.map((i) => <tr key={i.id} className="border-b border-line/5"><td className="py-3">{i.item_name}</td><td className="py-3 text-center">{i.quantity}</td><td className="py-3 text-right">{money(i.price)}</td><td className="py-3 text-right">{money(i.subtotal)}</td></tr>)}</tbody></table>
          <dl className="ml-auto mt-4 max-w-xs space-y-1.5 text-sm"><div className="flex justify-between"><dt className="text-mute">Subtotal</dt><dd>{money(order.subtotal)}</dd></div><div className="flex justify-between"><dt className="text-mute">Tax</dt><dd>{money(order.tax)}</dd></div><div className="flex justify-between border-t border-line/10 pt-2 text-lg font-bold"><dt>Total</dt><dd className="text-accent">{money(order.total)}</dd></div></dl>
          <div className="no-print mt-8 flex flex-wrap gap-3"><button onClick={() => window.print()} className="btn-ghost"><Printer size={16} />Print receipt</button>
            {user && order.user_id === user.id && order.status === 'Pending' && <button onClick={cancel} className="btn-danger">Cancel order</button>}</div>
        </div>
      )}
    </div>
  )
}
