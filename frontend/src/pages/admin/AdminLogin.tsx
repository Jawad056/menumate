import { FormEvent, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Loader2, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { errMsg } from '../../services/api'
import { Field, Logo } from '../../components/ui'

export default function AdminLogin() {
  const { user, login, logout } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)
  if (user?.role === 'admin') return <Navigate to="/admin" replace />
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true)
    try { if (user) logout(); await login(f.email, f.password, true); nav('/admin') } catch (err) { toast.error(errMsg(err)) } finally { setBusy(false) }
  }
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="card w-full max-w-md p-8">
        <Logo className="justify-center" />
        <div className="mx-auto mt-6 grid h-12 w-12 place-items-center rounded-2xl bg-accent/15 text-accent"><ShieldCheck /></div>
        <h1 className="h-display mt-3 text-center text-2xl">Admin sign in</h1><p className="mb-6 mt-1 text-center text-sm text-mute">Authorised staff only</p>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Email"><input required type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          <Field label="Password"><input required type="password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
          <button disabled={busy} className="btn-primary w-full !py-3">{busy && <Loader2 size={16} className="animate-spin" />}Sign in</button>
        </form>
        <button type="button" onClick={() => setF({ email: 'admin@menumate.pk', password: 'Admin@123' })} className="mt-3 w-full text-xs text-mute hover:text-accent">Fill demo admin credentials</button>
        <Link to="/" className="mt-4 block text-center text-sm text-mute hover:text-accent">← Back to website</Link>
      </div>
    </div>
  )
}
