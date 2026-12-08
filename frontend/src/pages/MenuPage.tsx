import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, UtensilsCrossed, X } from 'lucide-react'
import api, { errMsg } from '../services/api'
import FoodCard from '../components/FoodCard'
import { CardSkeletons } from '../components/Skeleton'
import { Empty } from '../components/ui'
import { Category, MenuItem } from '../types'

export default function MenuPage() {
  const [sp, setSp] = useSearchParams()
  const [items, setItems] = useState<MenuItem[]>([])
  const [cats, setCats] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState(sp.get('q') || '')
  const category = sp.get('category') || '', type = sp.get('type') || '', sort = sp.get('sort') || 'popular', q = sp.get('q') || ''

  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }) }
  useEffect(() => { api.get('/categories').then((r) => setCats(r.data)).catch(() => {}) }, [])
  useEffect(() => { const t = setTimeout(() => search !== q && set('q', search), 350); return () => clearTimeout(t) }, [search])
  useEffect(() => {
    setLoading(true)
    api.get('/menu', { params: { q: q || undefined, category_id: category || undefined, food_type: type || undefined, sort } })
      .then((r) => { setItems(r.data); setError('') }).catch((e) => setError(errMsg(e))).finally(() => setLoading(false))
  }, [q, category, type, sort])

  const chip = (active: boolean) => `whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition ${active ? 'border-accent bg-accent text-black' : 'border-line/15 text-mute hover:border-accent/50 hover:text-ink'}`
  return (
    <div className="container-x py-10">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent">Our Menu</p>
      <h1 className="h-display mt-1 text-4xl sm:text-5xl">What are you craving?</h1>
      <div className="mt-8 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-mute" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search dishes, ingredients…" className="input !pl-11" />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-mute"><X size={16} /></button>}</div>
        <select value={sort} onChange={(e) => set('sort', e.target.value)} className="input lg:w-52"><option value="popular">Most popular</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="newest">Newest</option></select>
        <div className="flex gap-2">{[['', 'All'], ['veg', '🟢 Veg'], ['non-veg', '🔴 Non-Veg']].map(([v, l]) => <button key={v} onClick={() => set('type', v)} className={chip(type === v)}>{l}</button>)}</div>
      </div>
      <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1">
        <button onClick={() => set('category', '')} className={chip(!category)}>All</button>
        {cats.map((c) => <button key={c.id} onClick={() => set('category', String(c.id))} className={chip(category === String(c.id))}>{c.name}</button>)}
      </div>
      <div className="mt-8">
        {error ? <Empty title="Couldn't load the menu" text={error} /> : loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"><CardSkeletons /></div>
          : items.length === 0 ? <Empty icon={<UtensilsCrossed size={28} />} title="No dishes found" text="Try a different search or clear your filters." action={<button className="btn-primary" onClick={() => { setSearch(''); setSp({}) }}>Clear filters</button>} />
          : <><p className="mb-4 text-sm text-mute">{items.length} dishes</p><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map((m, i) => <div key={m.id} className="relative"><FoodCard item={m} index={i} /></div>)}</div></>}
      </div>
    </div>
  )
}
