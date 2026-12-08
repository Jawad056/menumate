import { FormEvent, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Banknote, Loader2 } from 'lucide-react'
import api, { errMsg, money } from '../services/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { Field } from '../components/ui'

export default function Checkout() {
  const { items, subtotal, tax, taxRate, total, clear } = useCart()
  const { user } = useAuth()
  const nav = useNavigate()
  const [busy, setBusy] = useState(false)
  const [f, setF] = useState({ customer_name: user?.full_name || '', phone: user?.phone || '', email: user?.email || '', delivery_address: '', notes: '' })
  const on = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value })
  if (!items.length) return <Navigate to="/cart" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true)
    try {
      const { data } = await api.post('/orders', { ...f, notes: f.notes || null, items: items.map((i: any) => ({ menu_item_id: i.id, quantity: i.quantity })) })
      clear(); toast.success('Order placed!'); nav(`/track/${data.order_number}`, { replace: true })
    } catch (err) { toast.error(errMsg(err)) } finally { setBusy(false) }
  }
  return (
    <div className="container-x py-10">
      <h1 className="h-display mb-8 text-4xl">Checkout</h1>
      {!user && <p className="mb-6 rounded-xl border border-accent/30 bg-accent/10 p-4 text-sm"><Link to="/login" state={{ from: '/checkout' }} className="font-semibold text-accent underline">Sign in</Link> to save this order to your history, or continue as guest.</p>}
      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-3">
        <div className="card space-y-5 p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold">Delivery details</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name"><input required minLength={2} className="input" value={f.customer_name} onChange={on('customer_name')} placeholder="Ali Raza" /></Field>
            <Field label="Phone"><input required minLength={7} type="tel" className="input" value={f.phone} onChange={on('phone')} placeholder="0300 1234567" /></Field>
          </div>
          <Field label="Email"><input required type="email" className="input" value={f.email} onChange={on('email')} placeholder="you@example.com" /></Field>
          <Field label="Delivery address"><textarea required minLength={5} rows={3} className="input" value={f.delivery_address} onChange={on('delivery_address')} placeholder="House #, street, area, city" /></Field>
          <Field label="Order notes (optional)"><textarea rows={2} maxLength={500} className="input" value={f.notes} onChange={on('notes')} placeholder="Less spicy, no onions…" /></Field>
          <div className="flex items-center gap-3 rounded-xl border border-accent/30 bg-accent/10 p-4"><Banknote className="text-accent" /><div><div className="font-semibold">Cash on Delivery</div><div className="text-xs text-mute">Pay in cash when your order arrives.</div></div></div>
        </div>
        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Order Summary</h2>
          <ul className="mt-4 space-y-2 border-b border-line/10 pb-4 text-sm">{items.map((i: any) => <li key={i.id} className="flex justify-between gap-3"><span>{i.quantity} × {i.name}</span><span className="text-mute">{money(i.price * i.quantity)}</span></li>)}</ul>
          <dl className="mt-4 space-y-2 text-sm"><div className="flex justify-between"><dt className="text-mute">Subtotal</dt><dd>{money(subtotal)}</dd></div><div className="flex justify-between"><dt className="text-mute">Tax ({Math.round(taxRate * 100)}%)</dt><dd>{money(tax)}</dd></div>
            <div className="flex justify-between pt-2 text-lg font-bold"><dt>Total</dt><dd className="text-accent">{money(total)}</dd></div></dl>
          <button disabled={busy} className="btn-primary mt-6 w-full !py-3.5">{busy ? <Loader2 className="animate-spin" size={18} /> : null}Place Order</button>
          <p className="mt-3 text-center text-xs text-mute">Final prices are confirmed by our server.</p>
        </aside>
      </form>
    </div>
  )
}
