import { useState } from 'react'
import { imgUrl } from '../services/api'

const FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e293b"/><stop offset="1" stop-color="#92400e"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><text x="400" y="330" font-size="120" text-anchor="middle">🍽️</text></svg>`)

export default function FoodImage({ src, alt, className = '' }: { src?: string | null; alt: string; className?: string }) {
  const [bad, setBad] = useState(false)
  return <img src={bad || !src ? FALLBACK : imgUrl(src)} alt={alt} loading="lazy" onError={() => setBad(true)} className={`object-cover ${className}`} />
}
