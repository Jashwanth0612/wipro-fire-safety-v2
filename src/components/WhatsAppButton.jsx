import { MessageCircle } from 'lucide-react'
import { useLocation } from 'react-router-dom'

export default function WhatsAppButton() {
  const { pathname } = useLocation()
  // Contact already lists WhatsApp, and staff screens do not need it; there it only covered form fields.
  if (pathname === '/contact' || pathname.startsWith('/admin')) return null
  return <a className="whatsapp-contact" href="https://wa.me/919440363701" target="_blank" rel="noreferrer" aria-label="WhatsApp enquiry"><MessageCircle size={20} aria-hidden="true" /><span>WhatsApp enquiry</span></a>
}
