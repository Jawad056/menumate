import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, LayoutDashboard, LogOut, Menu as MenuIcon, Moon, ShoppingBag, Sun, User as UserIcon, X } from 'lucide-react'
import { Logo } from './ui'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useTheme } from '../context/ThemeContext'

const links = [['/', 'Home'], ['/menu', 'Menu'], ['/track', 'Track Order'], ['/qr', 'QR Menu']]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const { count } = useCart()
  const { theme, toggle } = useTheme()
  const nav = useNavigate()
  const cls = ({ isActive }: any) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'text-accent' : 'text-mute hover:text-ink'}`
  return (
    <header className="no-print sticky top-0 z-50 border-b border-line/10 bg-bg/80 backdrop-blur-xl">
      <div className="container-x flex h-16 items-center justify-between">
        <Link to="/"><Logo /></Link>
        <nav className="hidden items-center gap-1 md:flex">{links.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{l}</NavLink>)}</nav>
        <div className="flex items-center gap-1.5">
          <button onClick={toggle} aria-label="Toggle theme" className="rounded-xl p-2.5 text-mute transition hover:bg-line/10 hover:text-ink">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          {user && <Link to="/favorites" aria-label="Favourites" className="hidden rounded-xl p-2.5 text-mute transition hover:bg-line/10 hover:text-ink sm:block"><Heart size={18} /></Link>}
          <Link to="/cart" aria-label="Cart" className="relative rounded-xl p-2.5 text-mute transition hover:bg-line/10 hover:text-ink">
            <ShoppingBag size={18} />
            {count > 0 && <motion.span key={count} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-black">{count}</motion.span>}
          </Link>
          {user ? (
            <div className="hidden items-center gap-1 md:flex">
              {user.role === 'admin' && <Link to="/admin" className="btn-ghost !py-2"><LayoutDashboard size={16} />Admin</Link>}
              <Link to="/profile" className="btn-ghost !py-2"><UserIcon size={16} />{user.full_name.split(' ')[0]}</Link>
              <button onClick={() => { logout(); nav('/') }} aria-label="Logout" className="rounded-xl p-2.5 text-mute hover:bg-line/10 hover:text-red-400"><LogOut size={18} /></button>
            </div>
          ) : <Link to="/login" className="btn-primary hidden !py-2 md:inline-flex">Sign in</Link>}
          <button onClick={() => setOpen(!open)} aria-label="Menu" className="rounded-xl p-2.5 md:hidden">{open ? <X size={20} /> : <MenuIcon size={20} />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-line/10 md:hidden">
            <div className="container-x flex flex-col gap-1 py-3" onClick={() => setOpen(false)}>
              {links.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{l}</NavLink>)}
              {user ? (<>
                <NavLink to="/favorites" className={cls}>Favourites</NavLink><NavLink to="/profile" className={cls}>My Profile & Orders</NavLink>
                {user.role === 'admin' && <NavLink to="/admin" className={cls}>Admin Dashboard</NavLink>}
                <button onClick={() => { logout(); nav('/') }} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-400">Logout</button>
              </>) : <NavLink to="/login" className={cls}>Sign in / Register</NavLink>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
