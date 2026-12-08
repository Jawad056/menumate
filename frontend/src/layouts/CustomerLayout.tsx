import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MessageCircle } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { WHATSAPP } from '../services/api'

export default function CustomerLayout() {
  const { pathname } = useLocation()
  return (
    <div className="min-h-screen">
      <Navbar />
      <motion.main key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}><Outlet /></motion.main>
      <Footer />
      <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hi MenuMate! I have a question.')}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"
        className="no-print fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-500/30 transition hover:scale-110"><MessageCircle size={26} /></a>
    </div>
  )
}
