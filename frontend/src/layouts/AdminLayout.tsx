import { useState } from 'react'
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom'
import { ClipboardList, Globe, LayoutDashboard, LogOut, Menu as MenuIcon, Moon, Sun, Tags, UtensilsCrossed, Users, X } from 'lucide-react'
import { Logo } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const nav = [['/admin', 'Overview', LayoutDashboard], ['/admin/menu', 'Menu Items', UtensilsCrossed], ['/admin/categories', 'Categories', Tags], ['/admin/orders', 'Orders', ClipboardList], ['/admin/customers', 'Customers', Users]] as const

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const go = useNavigate()
  const side = (
    <div className="flex h-full flex-col p-5">
      <Link to="/admin" className="mb-8 block"><Logo /><span className="ml-11 text-[11px] uppercase tracking-widest text-mute">Admin Panel</span></Link>
      <nav className="flex-1 space-y-1">
        {nav.map(([to, l, I]) => (
          <NavLink key={to} to={to} end={to === '/admin'} onClick={() => setOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${isActive ? 'bg-accent text-black' : 'text-mute hover:bg-line/10 hover:text-ink'}`}><I size={18} />{l}</NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-line/10 pt-4">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-mute hover:bg-line/10"><Globe size={18} />View website</Link>
        <button onClick={() => { logout(); go('/admin/login') }} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-red-400 hover:bg-red-500/10"><LogOut size={18} />Logout</button>
      </div>
    </div>
  )
  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-line/10 bg-card lg:block">{side}</aside>
      {open && <div className="fixed inset-0 z-50 bg-black/60 lg:hidden" onClick={() => setOpen(false)}><aside className="h-full w-64 bg-card" onClick={(e) => e.stopPropagation()}>{side}</aside></div>}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line/10 bg-bg/80 px-4 backdrop-blur-xl sm:px-8">
          <button onClick={() => setOpen(!open)} className="rounded-xl p-2 lg:hidden">{open ? <X /> : <MenuIcon />}</button>
          <div className="ml-auto flex items-center gap-3">
            <button onClick={toggle} className="rounded-xl p-2.5 text-mute hover:bg-line/10">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
            <div className="text-right text-sm leading-tight"><div className="font-semibold">{user?.full_name}</div><div className="text-xs text-mute">Administrator</div></div>
          </div>
        </header>
        <main className="p-4 sm:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
