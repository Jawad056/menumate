import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import api from '../services/api'
import FoodCard from '../components/FoodCard'
import { CardSkeletons } from '../components/Skeleton'
import { Empty } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { MenuItem } from '../types'

export default function Favorites() {
  const [items, setItems] = useState<MenuItem[] | null>(null)
  const { favs } = useAuth()
  useEffect(() => { api.get('/users/me/favorites').then((r) => setItems(r.data)).catch(() => setItems([])) }, [])
  const shown = items?.filter((i) => favs.includes(i.id))
  return (
    <div className="container-x py-10">
      <h1 className="h-display text-4xl">Your Favourites</h1>
      <div className="mt-8">{!shown ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"><CardSkeletons n={4} /></div> : shown.length === 0
        ? <Empty icon={<Heart size={28} />} title="No favourites yet" text="Tap the heart on any dish to save it here." action={<Link to="/menu" className="btn-primary">Explore menu</Link>} />
        : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{shown.map((m, i) => <div key={m.id} className="relative"><FoodCard item={m} index={i} /></div>)}</div>}</div>
    </div>
  )
}
