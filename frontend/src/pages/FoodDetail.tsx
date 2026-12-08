import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Heart, Minus, Plus, ShoppingBag } from 'lucide-react'
import api, { errMsg, money } from '../services/api'
import FoodImage from '../components/FoodImage'
import { VegDot } from '../components/FoodCard'
import { Skeleton } from '../components/Skeleton'
import { Empty } from '../components/ui'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { MenuItem } from '../types'

export default function FoodDetail() {
  const { id } = useParams()
  const [item, setItem] = useState<MenuItem | null>(null)
  const [error, setError] = useState('')
  const [qty, setQty] = useState(1)
  const { add } = useCart()
  const { favs, toggleFav } = useAuth()
  const nav = useNavigate()
  useEffect(() => { setItem(null); api.get(`/menu/${id}`).then((r) => setItem(r.data)).catch((e) => setError(errMsg(e))) }, [id])

  if (error) return <div className="container-x py-16"><Empty title="Dish not found" text={error} action={<Link to="/menu" className="btn-primary">Back to menu</Link>} /></div>
  if (!item) return <div className="container-x grid gap-10 py-10 md:grid-cols-2"><Skeleton className="h-[420px]" /><div className="space-y-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-24" /><Skeleton className="h-12 w-1/2" /></div></div>
  return (
    <div className="container-x py-10">
      <Link to="/menu" className="mb-6 inline-flex items-center gap-2 text-sm text-mute hover:text-accent"><ArrowLeft size={16} />Back to menu</Link>
      <div className="grid gap-10 md:grid-cols-2">
        <div className="overflow-hidden rounded-3xl"><FoodImage src={item.image} alt={item.name} className="aspect-[4/3] w-full" /></div>
        <div className="flex flex-col">
          <div className="flex items-center gap-3 text-sm text-mute"><VegDot type={item.food_type} />{item.food_type === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}<span>•</span>{item.category_name}</div>
          <h1 className="h-display mt-3 text-4xl sm:text-5xl">{item.name}</h1>
          <div className="mt-4 flex items-center gap-4"><span className="text-3xl font-bold text-accent">{money(item.price)}</span>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.is_available ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>{item.is_available ? 'Available' : 'Sold out'}</span></div>
          <p className="mt-5 text-mute">{item.description}</p>
          {item.ingredients && <div className="mt-6"><h3 className="label">Ingredients</h3><div className="flex flex-wrap gap-2">{item.ingredients.split(',').map((x) => <span key={x} className="rounded-full border border-line/15 px-3 py-1 text-sm">{x.trim()}</span>)}</div></div>}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-line/15"><button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3 hover:text-accent" aria-label="Decrease"><Minus size={16} /></button><span className="w-10 text-center font-semibold">{qty}</span><button onClick={() => setQty(Math.min(50, qty + 1))} className="p-3 hover:text-accent" aria-label="Increase"><Plus size={16} /></button></div>
            <button disabled={!item.is_available} onClick={() => add(item, qty)} className="btn-primary !px-7 !py-3.5"><ShoppingBag size={18} />Add to Cart · {money(item.price * qty)}</button>
            <button onClick={() => toggleFav(item.id)} className="btn-ghost !p-3.5" aria-label="Favourite"><Heart size={18} className={favs.includes(item.id) ? 'fill-red-500 text-red-500' : ''} /></button>
          </div>
          <button disabled={!item.is_available} onClick={() => { add(item, qty); nav('/cart') }} className="mt-3 w-fit text-sm text-accent hover:underline disabled:opacity-40">Add &amp; go to cart →</button>
        </div>
      </div>
    </div>
  )
}
