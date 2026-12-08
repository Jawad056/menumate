import { FormEvent, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Loader2, Pencil, Plus, Search, Star, Trash2, Upload } from 'lucide-react'
import api, { errMsg, money } from '../../services/api'
import FoodImage from '../../components/FoodImage'
import { Empty, Field, Modal } from '../../components/ui'
import { Category, MenuItem } from '../../types'

const blank = { name: '', description: '', price: '', image: '', category_id: '', ingredients: '', is_available: true, is_featured: false, food_type: 'non-veg' }

export default function MenuManagement() {
  const [items, setItems] = useState<MenuItem[]>([])
  const [cats, setCats] = useState<Category[]>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<any>(null)
  const [busy, setBusy] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const load = () => Promise.all([api.get('/menu'), api.get('/categories')]).then(([m, c]) => { setItems(m.data); setCats(c.data) }).catch((e) => toast.error(errMsg(e))).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const upload = async (f?: File) => {
    if (!f) return
    const fd = new FormData(); fd.append('file', f); setBusy(true)
    try { const r = await api.post('/menu/upload', fd); setEdit((e: any) => ({ ...e, image: r.data.url })); toast.success('Image uploaded') } catch (e) { toast.error(errMsg(e)) } finally { setBusy(false) }
  }
  const save = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true)
    const body = { ...edit, price: Number(edit.price), category_id: Number(edit.category_id), image: edit.image || null, description: edit.description || null, ingredients: edit.ingredients || null }
    delete body.id; delete body.category_name; delete body.popularity; delete body.created_at
    try {
      if (edit.id) await api.put(`/menu/${edit.id}`, body); else await api.post('/menu', body)
      toast.success(edit.id ? 'Item updated' : 'Item created'); setEdit(null); load()
    } catch (err) { toast.error(errMsg(err)) } finally { setBusy(false) }
  }
  const del = async (i: MenuItem) => {
    if (!confirm(`Delete "${i.name}"? Past orders keep their history.`)) return
    try { await api.delete(`/menu/${i.id}`); toast.success('Item deleted'); load() } catch (e) { toast.error(errMsg(e)) }
  }
  const quick = async (i: MenuItem, patch: Partial<MenuItem>) => {
    const { id, category_name, popularity, created_at, ...rest } = i as any
    try { await api.put(`/menu/${i.id}`, { ...rest, ...patch }); load() } catch (e) { toast.error(errMsg(e)) }
  }
  const shown = items.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()) || (i.category_name || '').toLowerCase().includes(q.toLowerCase()))
  const on = (k: string) => (e: any) => setEdit({ ...edit, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="h-display text-3xl">Menu Items</h1><p className="text-sm text-mute">{items.length} dishes</p></div>
        <button onClick={() => setEdit({ ...blank, category_id: cats[0]?.id || '' })} className="btn-primary"><Plus size={16} />Add item</button></div>
      <div className="relative max-w-sm"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mute" /><input className="input !pl-10" placeholder="Search items…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {loading ? <Loader2 className="animate-spin text-accent" /> : shown.length === 0 ? <Empty title="No items" /> : (
        <div className="card overflow-x-auto"><table className="w-full min-w-[760px] text-sm"><thead><tr className="border-b border-line/10 text-left text-xs uppercase text-mute"><th className="px-4 py-3">Item</th><th>Category</th><th>Price</th><th>Available</th><th>Featured</th><th className="pr-4 text-right">Actions</th></tr></thead>
          <tbody>{shown.map((i) => (
            <tr key={i.id} className="border-b border-line/5 last:border-0">
              <td className="px-4 py-3"><div className="flex items-center gap-3"><FoodImage src={i.image} alt={i.name} className="h-12 w-12 rounded-lg" /><span className="font-medium">{i.name}</span></div></td>
              <td className="text-mute">{i.category_name}</td><td className="font-semibold">{money(i.price)}</td>
              <td><input type="checkbox" checked={i.is_available} onChange={(e) => quick(i, { is_available: e.target.checked })} className="h-4 w-4 accent-amber-500" /></td>
              <td><button onClick={() => quick(i, { is_featured: !i.is_featured })} aria-label="Toggle featured"><Star size={18} className={i.is_featured ? 'fill-accent text-accent' : 'text-mute'} /></button></td>
              <td className="pr-4"><div className="flex justify-end gap-1"><button onClick={() => setEdit({ ...i, price: String(i.price), image: i.image || '', description: i.description || '', ingredients: i.ingredients || '' })} className="rounded-lg p-2 hover:bg-line/10" aria-label="Edit"><Pencil size={16} /></button><button onClick={() => del(i)} className="rounded-lg p-2 text-red-400 hover:bg-red-500/10" aria-label="Delete"><Trash2 size={16} /></button></div></td>
            </tr>))}</tbody></table></div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Edit item' : 'Add item'} wide>
        {edit && <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Name"><input required minLength={2} className="input" value={edit.name} onChange={on('name')} /></Field><Field label="Price (Rs.)"><input required type="number" min={1} step="1" className="input" value={edit.price} onChange={on('price')} /></Field></div>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Category"><select required className="input" value={edit.category_id} onChange={on('category_id')}><option value="" disabled>Select…</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
            <Field label="Type"><select className="input" value={edit.food_type} onChange={on('food_type')}><option value="veg">Veg</option><option value="non-veg">Non-Veg</option></select></Field></div>
          <Field label="Description"><textarea rows={2} className="input" value={edit.description} onChange={on('description')} /></Field>
          <Field label="Ingredients (comma separated)"><input className="input" value={edit.ingredients} onChange={on('ingredients')} /></Field>
          <Field label="Image"><div className="flex gap-3"><input className="input" placeholder="https://… or upload →" value={edit.image} onChange={on('image')} />
            <input ref={file} type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} /><button type="button" onClick={() => file.current?.click()} className="btn-ghost shrink-0"><Upload size={16} />Upload</button></div></Field>
          {edit.image && <FoodImage src={edit.image} alt="preview" className="h-32 w-full rounded-xl" />}
          <div className="flex gap-6 text-sm"><label className="flex items-center gap-2"><input type="checkbox" className="accent-amber-500" checked={edit.is_available} onChange={on('is_available')} />Available</label><label className="flex items-center gap-2"><input type="checkbox" className="accent-amber-500" checked={edit.is_featured} onChange={on('is_featured')} />Featured</label></div>
          <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setEdit(null)} className="btn-ghost">Cancel</button><button disabled={busy} className="btn-primary">{busy && <Loader2 size={16} className="animate-spin" />}Save</button></div>
        </form>}
      </Modal>
    </div>
  )
}
