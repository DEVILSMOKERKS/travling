import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowUpIcon, WhatsAppIcon } from './Icons.jsx'
import { buildWhatsAppUrl } from '../config/siteConfig.js'
import { trackLeadClick } from '../utils/leadTracker.js'

export default function FloatingActions({ trekName }) {
  const { pathname } = useLocation()
  const [showTop, setShowTop] = useState(false)
  const isTrekDetail = /^\/treks\/[^/]+\/?$/.test(pathname)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const message = trekName
    ? `Hi! I have a question about the ${trekName}.`
    : "Hi! I'd like help choosing a Himalayan trek."

  return (
    <div className={`floating-actions ${isTrekDetail ? 'has-mobile-sticky-bar' : ''}`}>
      {showTop && (
        <button
          type="button"
          className="floating-top-btn"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUpIcon className="icon-sm" />
        </button>
      )}

      <a
        className="floating-whatsapp-btn"
        href={buildWhatsAppUrl(message)}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with us on WhatsApp"
        onClick={() =>
          trackLeadClick({
            action: 'whatsapp_click',
            source: 'Floating WhatsApp Button',
            trekName: trekName || '',
          })
        }
      >
        <span className="floating-whatsapp-tooltip" aria-hidden="true">Chat with us</span>
        <WhatsAppIcon className="icon-md" />
      </a>
    </div>
  )
}
