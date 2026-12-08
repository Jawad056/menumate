import { FormEvent, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { errMsg } from '../services/api'
import { Field, Logo } from '../components/ui'

function Shell({ title, sub, children, foot }: any) {
  return <div className="grid min-h-[75vh] place-items-center px-4 py-12"><div className="card w-full max-w-md p-8"><Logo className="mb-6 justify-center" /><h1 className="h-display text-center text-3xl">{title}</h1><p className="mb-6 mt-1 text-center text-sm text-mute">{sub}</p>{children}<p className="mt-6 text-center text-sm text-mute">{foot}</p></div></div>
}

export function Login() {
  const { user, login } = useAuth()
  const nav = useNavigate()
  const from = (useLocation().state as any)?.from || '/'
  const [f, setF] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={from} replace />
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true)
    try { const u = await login(f.email, f.password); toast.success(`Welcome back, ${u.full_name.split(' ')[0]}!`); nav(from, { replace: true }) } catch (err) { toast.error(errMsg(err)) } finally { setBusy(false) }
  }
  return (
    <Shell title="Welcome back" sub="Sign in to view orders and favourites" foot={<>New here? <Link to="/register" className="font-semibold text-accent">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email"><input required type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Password"><input required type="password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
        <button disabled={busy} className="btn-primary w-full !py-3">{busy && <Loader2 size={16} className="animate-spin" />}Sign in</button>
      </form>
      <button type="button" onClick={() => setF({ email: 'customer@menumate.pk', password: 'Customer@123' })} className="mt-3 w-full text-center text-xs text-mute hover:text-accent">Fill demo customer credentials</button>
    </Shell>
  )
}

export function Register() {
  const { user, register } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ full_name: '', email: '', phone: '', password: '' })
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/" replace />
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true)
    try { await register({ ...f, phone: f.phone || null }); toast.success('Account created!'); nav('/') } catch (err) { toast.error(errMsg(err)) } finally { setBusy(false) }
  }
  const on = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value })
  return (
    <Shell title="Create account" sub="Order faster and track every delivery" foot={<>Already registered? <Link to="/login" className="font-semibold text-accent">Sign in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name"><input required minLength={2} className="input" value={f.full_name} onChange={on('full_name')} /></Field>
        <Field label="Email"><input required type="email" className="input" value={f.email} onChange={on('email')} /></Field>
        <Field label="Phone"><input type="tel" className="input" value={f.phone} onChange={on('phone')} /></Field>
        <Field label="Password (min 6 characters)"><input required minLength={6} maxLength={72} type="password" className="input" value={f.password} onChange={on('password')} /></Field>
        <button disabled={busy} className="btn-primary w-full !py-3">{busy && <Loader2 size={16} className="animate-spin" />}Create account</button>
      </form>
    </Shell>
  )
}
