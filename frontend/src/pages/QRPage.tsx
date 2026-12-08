import { QRCodeSVG } from 'qrcode.react'
import toast from 'react-hot-toast'
import { Copy, Printer } from 'lucide-react'
import { Logo } from '../components/ui'

export default function QRPage() {
  const url = `${window.location.origin}/menu`
  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-12">
      <div className="print-area card max-w-md p-10 text-center">
        <Logo className="justify-center" /><h1 className="h-display mt-5 text-3xl">Scan to view our menu</h1><p className="mt-2 text-sm text-mute">Point your phone camera at the code to open the live digital menu.</p>
        <div className="mx-auto mt-6 w-fit rounded-2xl bg-white p-5"><QRCodeSVG value={url} size={220} level="M" fgColor="#0b1120" /></div>
        <p className="mt-4 break-all font-mono text-xs text-mute">{url}</p>
        <div className="no-print mt-6 flex justify-center gap-3"><button onClick={() => window.print()} className="btn-primary"><Printer size={16} />Print</button>
          <button onClick={() => navigator.clipboard.writeText(url).then(() => toast.success('Link copied'))} className="btn-ghost"><Copy size={16} />Copy link</button></div>
      </div>
    </div>
  )
}
