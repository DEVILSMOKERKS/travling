import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

const difficultyLevels = ['Easy', 'Easy to Moderate', 'Moderate', 'Challenging']

function PhoneIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M7.2 3.8 9.5 7.4 8 9.1a14 14 0 0 0 6.9 6.9l1.7-1.5 3.6 2.3-.7 3.1a2 2 0 0 1-2.1 1.5A18.5 18.5 0 0 1 2.6 6.6a2 2 0 0 1 1.5-2.1l3.1-.7Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function WhatsAppIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4.1A8 8 0 1 1 20 11.6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 8.5c.3-.5.6-.4.9-.1l.8 1.2c.2.3.1.5-.1.8l-.4.5a5 5 0 0 0 2.5 2.5l.5-.4c.3-.2.5-.3.8-.1l1.2.8c.3.2.4.6-.1.9-.5.4-1.2.6-1.8.4-2.4-.7-4.5-2.8-5.2-5.2-.2-.6 0-1.3.4-1.8Z" fill="currentColor" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4 10h11m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function TrekMenuItems({ onNavigate }) {
  return (
    <div className="trek-menu-content">
      <div className="trek-menu-primary">
        <Link className="header-menu-item" to="/treks" onClick={onNavigate}>All treks <span aria-hidden="true">→</span></Link>
        <Link className="header-menu-item" to="/#featured" onClick={onNavigate}>Featured treks <span aria-hidden="true">→</span></Link>
      </div>
      <div className="trek-menu-group">
        <span className="header-menu-label">By difficulty</span>
        <div className="header-difficulty-list">
          {difficultyLevels.map((level) => (
            <Link
              className="header-menu-item"
              key={level}
              to={`/treks?difficulty=${encodeURIComponent(level)}`}
              onClick={onNavigate}
            >
              {level}<span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

function Header({ settings = {} }) {
  const { pathname } = useLocation()
  const menuButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const trekTriggerRef = useRef(null)
  const drawerWasOpen = useRef(false)
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 80)
  const [desktopTreksOpen, setDesktopTreksOpen] = useState(false)
  const [mobileTreksOpen, setMobileTreksOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const hasDarkHero = pathname === '/' || /^\/treks\/[^/]+\/?$/.test(pathname)
  const isSolid = !hasDarkHero || scrolled
  const phone = settings.phone ? String(settings.phone).replace(/[^\d+]/g, '') : ''
  const whatsapp = settings.whatsapp ? String(settings.whatsapp).replace(/\D/g, '') : ''
  const whatsappUrl = whatsapp ? `https://wa.me/${whatsapp}` : ''

  const closeMenus = () => {
    setDesktopTreksOpen(false)
    setMobileTreksOpen(false)
    setMobileOpen(false)
  }

  useEffect(() => {
    let frameId = 0
    const updateScrollState = () => {
      if (frameId) return
      frameId = window.requestAnimationFrame(() => {
        const next = window.scrollY > 80
        setScrolled((current) => current === next ? current : next)
        frameId = 0
      })
    }

    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateScrollState)
      if (frameId) window.cancelAnimationFrame(frameId)
    }
  }, [])

  useEffect(() => {
    if (!mobileOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false)
        setMobileTreksOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!drawerWasOpen.current && mobileOpen) closeButtonRef.current?.focus()
    if (drawerWasOpen.current && !mobileOpen) menuButtonRef.current?.focus()
    drawerWasOpen.current = mobileOpen
  }, [mobileOpen])

  const handleDesktopEscape = (event) => {
    if (event.key !== 'Escape' || !desktopTreksOpen) return
    setDesktopTreksOpen(false)
    trekTriggerRef.current?.focus()
  }

  return (
    <header className={`site-header public-header ${isSolid ? 'is-solid' : 'is-transparent'} ${scrolled ? 'is-scrolled' : ''} ${mobileOpen ? 'drawer-open' : ''}`} onKeyDown={handleDesktopEscape}>
      <div className="header-utility">
        <span className="header-utility-note">Himalayan trails, thoughtfully travelled</span>
        <div className="header-utility-links">
          {phone && <a href={`tel:${phone}`}><PhoneIcon /><span>Call Us</span></a>}
          <Link to="/contact" onClick={closeMenus}>Enquire</Link>
          {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noreferrer"><WhatsAppIcon /><span>WhatsApp</span></a>}
        </div>
      </div>

      <div className="header-main">
        <Link className="brand header-brand" to="/" onClick={closeMenus} aria-label={`${settings.site_name || 'Himalayan Trails'} home`}>
          <span className="brand-mark" aria-hidden="true">HT</span>
          <span className="header-brand-name">{settings.site_name || 'Himalayan Trails'}</span>
        </Link>

        <nav className="header-desktop-nav" aria-label="Main">
          <NavLink className="header-nav-link" to="/" end onClick={closeMenus}>Home</NavLink>
          <div
            className={`header-treks-dropdown ${desktopTreksOpen ? 'is-open' : ''}`}
            onMouseEnter={() => setDesktopTreksOpen(true)}
            onMouseLeave={(event) => {
              if (!event.currentTarget.contains(document.activeElement)) setDesktopTreksOpen(false)
            }}
            onFocus={() => setDesktopTreksOpen(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setDesktopTreksOpen(false)
            }}
          >
            <button
              aria-controls="desktop-treks-menu"
              aria-expanded={desktopTreksOpen}
              aria-current={pathname.startsWith('/treks') ? 'page' : undefined}
              className="header-nav-link header-dropdown-trigger"
              onClick={() => setDesktopTreksOpen(true)}
              ref={trekTriggerRef}
              type="button"
            >
              Treks <span className="header-chevron" aria-hidden="true"></span>
            </button>
            <div className="header-dropdown-panel" id="desktop-treks-menu" hidden={!desktopTreksOpen}>
              <TrekMenuItems onNavigate={closeMenus} />
            </div>
          </div>
          <Link className="header-nav-link" to="/why-us" onClick={closeMenus}>Why us</Link>
          <a className="header-nav-link" href="/#faqs" onClick={closeMenus}>FAQs</a>
          <Link className="header-nav-link" to="/contact" onClick={closeMenus}>Contact</Link>
          <Link className="header-nav-link header-winter-link" to="/treks?difficulty=Easy%20to%20Moderate" onClick={closeMenus}>
            Winter Treks <span className="header-new-pill">New</span>
          </Link>
        </nav>

        <div className="header-desktop-action">
          <Link className="header-cta" to="/treks" onClick={closeMenus}>Plan your trek <ArrowIcon /></Link>
        </div>

        <button
          aria-controls="mobile-site-navigation"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="header-menu-toggle"
          onClick={() => setMobileOpen((open) => !open)}
          ref={menuButtonRef}
          type="button"
        >
          <span></span><span></span><span></span>
        </button>
      </div>

      <button
        aria-hidden="true"
        className={`header-drawer-backdrop ${mobileOpen ? 'is-visible' : ''}`}
        onClick={() => setMobileOpen(false)}
        tabIndex={-1}
        type="button"
      />

      <aside
        aria-hidden={!mobileOpen}
        className={`header-drawer ${mobileOpen ? 'is-open' : ''}`}
        id="mobile-site-navigation"
        inert={!mobileOpen}
      >
        <div className="header-drawer-top">
          <span>Explore Himalayan Trails</span>
          <button aria-label="Close navigation menu" className="header-drawer-close" onClick={() => setMobileOpen(false)} ref={closeButtonRef} type="button">×</button>
        </div>
        <nav aria-label="Mobile main" className="header-mobile-nav">
          <NavLink className="header-mobile-link" to="/" end onClick={closeMenus}>Home</NavLink>
          <div className="header-mobile-accordion">
            <button
              aria-controls="mobile-treks-menu"
              aria-expanded={mobileTreksOpen}
              className="header-mobile-link header-mobile-accordion-trigger"
              onClick={() => setMobileTreksOpen((open) => !open)}
              type="button"
            >
              Treks <span className={`header-accordion-icon ${mobileTreksOpen ? 'is-open' : ''}`} aria-hidden="true"></span>
            </button>
            <div className="header-mobile-treks-panel" id="mobile-treks-menu" hidden={!mobileTreksOpen}>
              <TrekMenuItems onNavigate={closeMenus} />
            </div>
          </div>
          <Link className="header-mobile-link header-mobile-winter" to="/treks?difficulty=Easy%20to%20Moderate" onClick={closeMenus}>
            Winter Treks <span className="header-new-pill">New</span>
          </Link>
          <Link className="header-mobile-link" to="/why-us" onClick={closeMenus}>Why us</Link>
          <a className="header-mobile-link" href="/#faqs" onClick={closeMenus}>FAQs</a>
          <Link className="header-mobile-link" to="/contact" onClick={closeMenus}>Contact</Link>
        </nav>
        <div className="header-drawer-actions">
          <Link className="header-cta" to="/treks" onClick={closeMenus}>Plan your trek <ArrowIcon /></Link>
          <div className="header-drawer-contacts">
            {phone && <a href={`tel:${phone}`}><PhoneIcon /><span>Call Us</span></a>}
            {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noreferrer"><WhatsAppIcon /><span>WhatsApp</span></a>}
          </div>
        </div>
      </aside>
    </header>
  )
}

export default Header
