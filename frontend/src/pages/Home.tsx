import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Clock, MapPin, Phone, Quote, Star, Truck, ChefHat, ShieldCheck } from 'lucide-react'
import api, { errMsg } from '../services/api'
import FoodCard from '../components/FoodCard'
import FoodImage from '../components/FoodImage'
import { CardSkeletons } from '../components/Skeleton'
import { Category, MenuItem } from '../types'

const HERO = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1800&q=70'
const reviews = [
  ['Ayesha K.', 'The Chicken Tikka Pizza is unreal. Ordered at 8pm, hot at my door by 8:35.', 5],
  ['Hamza S.', 'Cleanest menu app I have used. The order tracker is a lovely touch.', 5],
  ['Sara M.', 'Beef Boti Platter for the whole family. Tender, smoky and great value.', 4],
]

export default function Home() {
  const [popular, setPopular] = useState<MenuItem[]>([])
  const [cats, setCats] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    Promise.all([api.get('/menu', { params: { sort: 'popular', limit: 8 } }), api.get('/categories')])
      .then(([m, c]) => { setPopular(m.data); setCats(c.data) }).catch((e) => setError(errMsg(e))).finally(() => setLoading(false))
  }, [])
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <FoodImage src={HERO} alt="Restaurant" className="absolute inset-0 -z-20 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b1120] via-[#0b1120]/85 to-[#0b1120]/30" />
        <div className="container-x flex min-h-[78vh] items-center py-20">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-2xl text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium backdrop-blur"><Star size={13} className="fill-accent text-accent" />Lahore's favourite digital menu</span>
            <h1 className="h-display mt-6 text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">Discover Deliciousness, <span className="text-accent">One Click Away.</span></h1>
            <p className="mt-6 max-w-xl text-lg text-white/75">Browse our full digital menu, build your order in seconds and track it live from kitchen to doorstep. Burgers, pizza, BBQ and more, made fresh daily.</p>
            <div className="mt-9 flex flex-wrap gap-3"><Link to="/menu" className="btn-primary !px-7 !py-3.5 text-base">Explore Menu <ArrowRight size={18} /></Link><Link to="/track" className="btn !border !border-white/25 !px-7 !py-3.5 text-base text-white hover:bg-white/10">Track an Order</Link></div>
            <div className="mt-12 flex gap-8 text-sm text-white/70">
              {[[Truck, '30 min delivery'], [ChefHat, 'Fresh daily'], [ShieldCheck, 'Cash on delivery']].map(([I, t]: any) => <span key={t} className="flex items-center gap-2"><I size={18} className="text-accent" />{t}</span>)}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container-x mt-20">
        <div className="mb-8 flex items-end justify-between"><div><p className="text-sm font-semibold uppercase tracking-widest text-accent">Browse</p><h2 className="h-display mt-1 text-3xl sm:text-4xl">Featured Categories</h2></div><Link to="/menu" className="hidden text-sm text-accent hover:underline sm:block">View full menu →</Link></div>
        {error && <p className="text-red-400">{error}</p>}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7">
          {loading ? Array.from({ length: 7 }).map((_, i) => <div key={i} className="h-40 animate-pulse rounded-2xl bg-line/10" />) : cats.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <Link to={`/menu?category=${c.id}`} className="group relative block h-40 overflow-hidden rounded-2xl">
                <FoodImage src={c.image} alt={c.name} className="h-full w-full transition duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/10" />
                <div className="absolute bottom-3 left-3 text-white"><div className="font-semibold">{c.name}</div><div className="text-xs text-white/70">{c.item_count} items</div></div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="container-x mt-24">
        <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-widest text-accent">Most loved</p><h2 className="h-display mt-1 text-3xl sm:text-4xl">Popular Dishes</h2></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{loading ? <CardSkeletons n={4} /> : popular.slice(0, 8).map((m, i) => <FoodCard key={m.id} item={m} index={i} />)}</div>
      </section>

      <section className="container-x mt-24">
        <div className="mb-8 text-center"><p className="text-sm font-semibold uppercase tracking-widest text-accent">Reviews</p><h2 className="h-display mt-1 text-3xl sm:text-4xl">What Our Guests Say</h2></div>
        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map(([n, t, s]: any, i) => (
            <motion.div key={n} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card p-6">
              <Quote className="text-accent/40" size={28} /><p className="mt-3 text-mute">{t}</p>
              <div className="mt-5 flex items-center justify-between"><span className="font-semibold">{n}</span><span className="flex">{Array.from({ length: s }).map((_, k) => <Star key={k} size={14} className="fill-accent text-accent" />)}</span></div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="container-x mt-24">
        <div className="card grid gap-8 overflow-hidden p-8 md:grid-cols-3 md:p-12">
          {[[Clock, 'Opening hours', 'Mon–Sun: 12:00 PM – 1:00 AM'], [MapPin, 'Visit us', 'MM Alam Road, Gulberg III, Lahore'], [Phone, 'Call to order', '+92 300 1234567']].map(([I, t, d]: any) => (
            <div key={t} className="flex gap-4"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent/15 text-accent"><I size={22} /></div><div><h4 className="font-semibold">{t}</h4><p className="mt-1 text-sm text-mute">{d}</p></div></div>
          ))}
        </div>
      </section>
    </>
  )
}
