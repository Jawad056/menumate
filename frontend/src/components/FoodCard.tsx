import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Plus } from 'lucide-react'
import FoodImage from './FoodImage'
import { money } from '../services/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { MenuItem } from '../types'

export const VegDot = ({ type }: { type: string }) => (
  <span title={type} className={`inline-grid h-4 w-4 place-items-center rounded-sm border-2 ${type === 'veg' ? 'border-emerald-500' : 'border-red-500'}`}>
    <span className={`h-1.5 w-1.5 rounded-full ${type === 'veg' ? 'bg-emerald-500' : 'bg-red-500'}`} />
  </span>
)

export default function FoodCard({ item, index = 0 }: { item: MenuItem; index?: number }) {
  const { add } = useCart()
  const { favs, toggleFav } = useAuth()
  const fav = favs.includes(item.id)
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (index % 4) * 0.06 }}
      className="card group relative flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-2xl hover:shadow-accent/10">
      <Link to={`/menu/${item.id}`} className="relative block h-48 overflow-hidden">
        <FoodImage src={item.image} alt={item.name} className={`h-full w-full transition duration-500 group-hover:scale-110 ${!item.is_available ? 'grayscale' : ''}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white backdrop-blur"><VegDot type={item.food_type} />{item.category_name}</span>
        {!item.is_available && <span className="absolute bottom-3 left-3 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">Sold out</span>}
        {item.is_featured && item.is_available && <span className="absolute bottom-3 left-3 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-black">★ Featured</span>}
      </Link>
      <button onClick={() => toggleFav(item.id)} aria-label="Favourite" className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white backdrop-blur transition hover:scale-110">
        <Heart size={16} className={fav ? 'fill-red-500 text-red-500' : ''} />
      </button>
      <div className="flex flex-1 flex-col p-4">
        <Link to={`/menu/${item.id}`} className="font-semibold leading-snug hover:text-accent">{item.name}</Link>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-mute">{item.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-lg font-bold text-accent">{money(item.price)}</span>
          <button disabled={!item.is_available} onClick={() => add(item)} className="btn-primary !px-3.5 !py-2"><Plus size={16} />Add</button>
        </div>
      </div>
    </motion.div>
  )
}
