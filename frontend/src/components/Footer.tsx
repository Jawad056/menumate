import { Link } from 'react-router-dom'
import { Facebook, Instagram, Mail, MapPin, Phone, Twitter } from 'lucide-react'
import { Logo } from './ui'

export default function Footer() {
  return (
    <footer className="no-print mt-24 border-t border-line/10">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2"><Logo /><p className="mt-4 max-w-sm text-sm text-mute">A digital restaurant menu with real-time online ordering. Fresh food, fast delivery, one click away.</p>
          <div className="mt-5 flex gap-3">{[Facebook, Instagram, Twitter].map((I, i) => <a key={i} href="https://example.com" target="_blank" rel="noreferrer" className="rounded-full border border-line/15 p-2.5 text-mute transition hover:border-accent hover:text-accent"><I size={16} /></a>)}</div></div>
        <div><h4 className="mb-4 font-semibold">Explore</h4><ul className="space-y-2 text-sm text-mute">
          {[['/menu', 'Menu'], ['/track', 'Track Order'], ['/qr', 'QR Menu'], ['/login', 'Sign in']].map(([to, l]) => <li key={to}><Link to={to} className="hover:text-accent">{l}</Link></li>)}</ul></div>
        <div><h4 className="mb-4 font-semibold">Contact</h4><ul className="space-y-3 text-sm text-mute">
          <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-accent" />MM Alam Road, Gulberg III, Lahore</li>
          <li className="flex gap-2"><Phone size={16} className="text-accent" />+92 300 1234567</li><li className="flex gap-2"><Mail size={16} className="text-accent" />hello@menumate.pk</li></ul></div>
      </div>
      <div className="border-t border-line/10 py-5 text-center text-xs text-mute">© {new Date().getFullYear()} MenuMate. University semester project.</div>
    </footer>
  )
}
