import { FormEvent, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import api, { errMsg } from '../../services/api'
import FoodImage from '../../components/FoodImage'
import { Empty, Field, Modal } from '../../components/ui'
import { Category } from '../../types'

export default function CategoryManagement() {
  const [cats, setCats] = useState<Category[]>([])
  const [edit, setEdit] = useState<any>(null)
  const load = () => api.get('/categories').then((r) => setCats(r.data)).catch((e) => toast.error(errMsg(e)))
  useEffect(() => { load() }, [])
  const save = async (e: FormEvent) => {
    e.preventDefault()
    const body = { name: edit.name, description: edit.description || null, image: edit.image || null }
    try { if (edit.id) await api.put(`/categories/${edit.id}`, body); else await api.post('/categories', body); toast.success('Category saved'); setEdit(null); load() } catch (err) { toast.error(errMsg(err)) }
  }
  const del = async (c: Category) => {
    if (!confirm(`Delete category "${c.name}"?`)) return
    try { await api.delete(`/categories/${c.id}`); toast.success('Category deleted'); load() } catch (e) { toast.error(errMsg(e)) }
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><div><h1 className="h-display text-3xl">Categories</h1><p className="text-sm text-mute">{cats.length} categories</p></div><button onClick={() => setEdit({ name: '', description: '', image: '' })} className="btn-primary"><Plus size={16} />Add category</button></div>
      {cats.length === 0 ? <Empty title="No categories yet" /> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{cats.map((c) => (
        <div key={c.id} className="card flex gap-4 p-4"><FoodImage src={c.image} alt={c.name} className="h-20 w-20 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1"><div className="font-semibold">{c.name}</div><p className="line-clamp-2 text-xs text-mute">{c.description}</p><div className="mt-1 text-xs text-accent">{c.item_count} items</div></div>
          <div className="flex flex-col"><button onClick={() => setEdit({ ...c, description: c.description || '', image: c.image || '' })} className="rounded-lg p-2 hover:bg-line/10" aria-label="Edit"><Pencil size={15} /></button><button onClick={() => del(c)} className="rounded-lg p-2 text-red-400 hover:bg-red-500/10" aria-label="Delete"><Trash2 size={15} /></button></div></div>))}</div>}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Edit category' : 'Add category'}>
        {edit && <form onSubmit={save} className="space-y-4">
          <Field label="Name"><input required minLength={2} className="input" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field label="Description"><textarea rows={2} className="input" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
          <Field label="Image URL"><input className="input" value={edit.image} onChange={(e) => setEdit({ ...edit, image: e.target.value })} /></Field>
          <div className="flex justify-end gap-3"><button type="button" onClick={() => setEdit(null)} className="btn-ghost">Cancel</button><button className="btn-primary">Save</button></div>
        </form>}
      </Modal>
    </div>
  )
}
