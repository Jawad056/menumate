import { ReactNode, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, SearchX } from 'lucide-react'

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h) }, [onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div onMouseDown={(e) => e.stopPropagation()} initial={{ y: 24, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 24, opacity: 0 }}
            className={`card max-h-[90vh] w-full overflow-y-auto p-6 shadow-2xl ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
            <div className="mb-5 flex items-center justify-between"><h3 className="text-lg font-semibold">{title}</h3><button onClick={onClose} className="rounded-lg p-1.5 hover:bg-line/10"><X size={18} /></button></div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const COLORS: Record<string, string> = {
  Pending: 'bg-amber-500/15 text-amber-400', Confirmed: 'bg-sky-500/15 text-sky-400', Preparing: 'bg-violet-500/15 text-violet-400',
  Ready: 'bg-teal-500/15 text-teal-400', Delivered: 'bg-emerald-500/15 text-emerald-400', Cancelled: 'bg-red-500/15 text-red-400',
}
export const StatusBadge = ({ status }: { status: string }) => <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${COLORS[status] || ''}`}>{status}</span>

export const Empty = ({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line/15 px-6 py-16 text-center">
    <div className="mb-4 rounded-full bg-accent/10 p-4 text-accent">{icon || <SearchX size={28} />}</div>
    <h3 className="text-lg font-semibold">{title}</h3>
    {text && <p className="mt-1 max-w-sm text-sm text-mute">{text}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
)

export const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="block"><span className="label">{label}</span>{children}</label>

export const Logo = ({ className = '' }: { className?: string }) => (
  <span className={`flex items-center gap-2 font-display text-xl font-bold ${className}`}>
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent-dark text-black">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 2v8a3 3 0 0 0 2 2.8V22h2v-9.2A3 3 0 0 0 13 10V2h-1.5v6h-1V2H9v6H8V2zM18 2c-2.5 1-3.5 4-3.5 7 0 1.5.5 2.5 2 2.5V22h2z" /></svg>
    </span>
    Menu<span className="text-accent">Mate</span>
  </span>
)
