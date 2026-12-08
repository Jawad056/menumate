import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import FoodImage from '../components/FoodImage'
import { Empty } from '../components/ui'
import { money } from '../services/api'

export default function Cart() {
  const { items, setQty, remove, clear, subtotal, tax, taxRate, total } = useCart()
  const nav = useNavigate()
  if (!items.length) return <div className="container-x py-16"><Empty icon={<ShoppingBag size={28} />} title="Your cart is empty" text="Looks like you haven't added anything yet." action={<Link to="/menu" className="btn-primary">Browse the menu</Link>} /></div>
  return (
    <div className="container-x py-10">
      <div className="mb-8 flex items-end justify-between"><h1 className="h-display text-4xl">Your Cart</h1><button onClick={clear} className="text-sm text-mute hover:text-red-400">Clear all</button></div>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((i: any) => (
            <div key={i.id} className="card flex gap-4 p-4">
              <Link to={`/menu/${i.id}`}><FoodImage src={i.image} alt={i.name} className="h-24 w-24 rounded-xl sm:h-28 sm:w-28" /></Link>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between gap-2"><Link to={`/menu/${i.id}`} className="font-semibold hover:text-accent">{i.name}</Link><button onClick={() => remove(i.id)} aria-label="Remove" className="text-mute hover:text-red-400"><Trash2 size={18} /></button></div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-xl border border-line/15"><button onClick={() => setQty(i.id, i.quantity - 1)} className="p-2 hover:text-accent" aria-label="Decrease"><Minus size={14} /></button><span className="w-8 text-center text-sm font-semibold">{i.quantity}</span><button onClick={() => setQty(i.id, i.quantity + 1)} className="p-2 hover:text-accent" aria-label="Increase"><Plus size={14} /></button></div>
                  <div className="text-right"><div className="font-bold text-accent">{money(i.price * i.quantity)}</div><div className="text-xs text-mute">{money(i.price)} each</div></div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Order Summary</h2>
          <dl className="mt-5 space-y-3 text-sm"><div className="flex justify-between"><dt className="text-mute">Subtotal</dt><dd>{money(subtotal)}</dd></div><div className="flex justify-between"><dt className="text-mute">Tax ({Math.round(taxRate * 100)}%)</dt><dd>{money(tax)}</dd></div>
            <div className="flex justify-between border-t border-line/10 pt-4 text-lg font-bold"><dt>Total</dt><dd className="text-accent">{money(total)}</dd></div></dl>
          <button onClick={() => nav('/checkout')} className="btn-primary mt-6 w-full !py-3.5">Proceed to Checkout</button>
          <Link to="/menu" className="mt-3 block text-center text-sm text-mute hover:text-accent">Continue shopping</Link>
        </aside>
      </div>
    </div>
  )
}
