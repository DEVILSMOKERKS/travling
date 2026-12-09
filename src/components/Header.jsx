import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Button from './Button.jsx'
import { ArrowRightIcon, BrandLogoMark, CloseIcon, HeartIcon, MailIcon, PhoneIcon, WhatsAppIcon } from './Icons.jsx'
import { buildWhatsAppUrl, getContactInfo } from '../config/siteConfig.js'
import { useTravel } from '../context/travelStore.js'

export { WhatsAppIcon }

const difficultyLevels = ['Easy', 'Easy to Moderate', 'Moderate', 'Difficult']

function TrekMenuItems({ onNavigate }) {
  return (
    <div className="trek-menu-content">
      <div className="trek-menu-primary">
        <Link className="header-menu-item" to="/treks" onClick={onNavigate}>
          All treks <span aria-hidden="true">→</span>
        </Link>
        <Link className="header-menu-item" to="/#featured" onClick={onNavigate}>
          Featured treks <span aria-hidden="true">→</span>
        </Link>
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
              {level} <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Header({ settings = {} }) {
  const { pathname } = useLocation()
  const menuButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const trekTriggerRef = useRef(null)
  const drawerWasOpen = useRef(false)
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 60)
  const [desktopTreksOpen, setDesktopTreksOpen] = useState(false)
  const [mobileTreksOpen, setMobileTreksOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const contact = getContactInfo(settings)
  const { savedSlugs, tripRequests, setDrawerOpen } = useTravel()
  const plannerCount = savedSlugs.length + tripRequests.length
  const whatsappUrl = buildWhatsAppUrl("Hi! I'd like to plan a Himalayan trek with Himalayan Trails.")
  const hasDarkHero = pathname === '/' || /^\/treks\/[^/]+\/?$/.test(pathname) || pathname === '/why-us'
  const isSolid = !hasDarkHero || scrolled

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
        const next = window.scrollY > 60
        setScrolled((current) => (current === next ? current : next))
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
    if (!desktopTreksOpen) return undefined
    const handleDocKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDesktopTreksOpen(false)
        trekTriggerRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleDocKeyDown)
    return () => document.removeEventListener('keydown', handleDocKeyDown)
  }, [desktopTreksOpen])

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

  return (
    <header
      className={`site-header public-header ${isSolid ? 'is-solid' : 'is-transparent'} ${scrolled ? 'is-scrolled' : ''} ${mobileOpen ? 'drawer-open' : ''}`}
    >
      <div className="header-utility">
        <span className="header-utility-note">Certified Himalayan Guides · Small Groups · Safety First</span>
        <div className="header-utility-links">
          <a href={`tel:${contact.phoneHref}`}>
            <PhoneIcon className="icon-xs" />
            <span>{contact.phoneDisplay}</span>
          </a>
          <a href={`mailto:${contact.email}`}>
            <MailIcon className="icon-xs" />
            <span>{contact.email}</span>
          </a>
          <a href={whatsappUrl} target="_blank" rel="noreferrer">
            <WhatsAppIcon className="icon-xs" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>

      <div className="header-main">
        <Link
          className="brand header-brand"
          to="/"
          onClick={closeMenus}
          aria-label={`${contact.siteName} home`}
        >
          <span className="brand-mark" aria-hidden="true">
            <BrandLogoMark className="brand-logo-svg" />
          </span>
          <span className="header-brand-name">{contact.siteName}</span>
        </Link>

        <nav className="header-desktop-nav" aria-label="Main">
          <NavLink className="header-nav-link" to="/" end onClick={closeMenus}>
            Home
          </NavLink>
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
              ref={trekTriggerRef}
              type="button"
              aria-controls="desktop-treks-menu"
              aria-expanded={desktopTreksOpen}
              aria-current={pathname.startsWith('/treks') ? 'page' : undefined}
              className="header-nav-link header-dropdown-trigger"
              onClick={() => setDesktopTreksOpen((open) => !open)}
            >
              <span>Treks</span>
              <span className="header-chevron" aria-hidden="true" />
            </button>
            <div className="header-dropdown-panel" id="desktop-treks-menu" hidden={!desktopTreksOpen}>
              <TrekMenuItems onNavigate={closeMenus} />
            </div>
          </div>
          <NavLink className="header-nav-link" to="/why-us" onClick={closeMenus}>
            Why Us
          </NavLink>
          <NavLink className="header-nav-link" to="/faqs" onClick={closeMenus}>
            FAQs
          </NavLink>
          <NavLink className="header-nav-link" to="/contact" onClick={closeMenus}>
            Contact
          </NavLink>
        </nav>

        <div className="header-desktop-action">
          <button
            type="button"
            className="header-saved-btn"
            onClick={() => {
              closeMenus()
              setDrawerOpen(true)
            }}
            aria-label={`Open My Trips and Bucket List (${plannerCount} items)`}
          >
            <HeartIcon className="icon-xs" filled={savedSlugs.length > 0} />
            <span>My Trips</span>
            {plannerCount > 0 && <span className="header-saved-badge">{plannerCount}</span>}
          </button>
          <Button variant="primary" size="sm" to="/treks" onClick={closeMenus}>
            <span>Explore Treks</span>
            <ArrowRightIcon className="icon-xs" />
          </Button>
        </div>

        <div className="header-mobile-controls">
          <button
            type="button"
            className="header-saved-btn header-saved-btn-compact"
            onClick={() => {
              closeMenus()
              setDrawerOpen(true)
            }}
            aria-label={`Open My Trips (${plannerCount})`}
          >
            <HeartIcon className="icon-xs" filled={savedSlugs.length > 0} />
            {plannerCount > 0 && <span className="header-saved-badge">{plannerCount}</span>}
          </button>
          <button
            ref={menuButtonRef}
            type="button"
            aria-controls="mobile-site-navigation"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="header-menu-toggle"
            onClick={() => setMobileOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <button
        type="button"
        aria-hidden="true"
        className={`header-drawer-backdrop ${mobileOpen ? 'is-visible' : ''}`}
        onClick={() => setMobileOpen(false)}
        tabIndex={-1}
      />

      <aside
        id="mobile-site-navigation"
        aria-hidden={!mobileOpen}
        aria-label="Mobile navigation"
        className={`header-drawer ${mobileOpen ? 'is-open' : ''}`}
        inert={!mobileOpen}
      >
        <div className="header-drawer-top">
          <span className="header-drawer-title">Menu</span>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close navigation menu"
            className="header-drawer-close"
            onClick={() => setMobileOpen(false)}
          >
            <CloseIcon className="icon-sm" />
          </button>
        </div>

        <nav aria-label="Mobile main" className="header-mobile-nav">
          <NavLink className="header-mobile-link" to="/" end onClick={closeMenus}>
            Home
          </NavLink>
          <div className="header-mobile-accordion">
            <button
              type="button"
              aria-controls="mobile-treks-menu"
              aria-expanded={mobileTreksOpen}
              className="header-mobile-link header-mobile-accordion-trigger"
              onClick={() => setMobileTreksOpen((open) => !open)}
            >
              <span>Treks</span>
              <span className={`header-accordion-icon ${mobileTreksOpen ? 'is-open' : ''}`} aria-hidden="true" />
            </button>
            <div className="header-mobile-treks-panel" id="mobile-treks-menu" hidden={!mobileTreksOpen}>
              <TrekMenuItems onNavigate={closeMenus} />
            </div>
          </div>
          <NavLink className="header-mobile-link" to="/why-us" onClick={closeMenus}>
            Why Us
          </NavLink>
          <NavLink className="header-mobile-link" to="/faqs" onClick={closeMenus}>
            FAQs
          </NavLink>
          <NavLink className="header-mobile-link" to="/contact" onClick={closeMenus}>
            Contact
          </NavLink>
        </nav>

        <div className="header-drawer-actions">
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              closeMenus()
              setDrawerOpen(true)
            }}
          >
            <HeartIcon className="icon-xs" filled={savedSlugs.length > 0} />
            <span>My Trips &amp; Bucket List ({plannerCount})</span>
          </Button>
          <Button variant="primary" size="md" to="/treks" onClick={closeMenus}>
            <span>Explore All Treks</span>
            <ArrowRightIcon className="icon-xs" />
          </Button>
          <div className="header-drawer-contacts">
            <a href={`tel:${contact.phoneHref}`}>
              <PhoneIcon className="icon-xs" />
              <span>Call Us</span>
            </a>
            <a href={`mailto:${contact.email}`}>
              <MailIcon className="icon-xs" />
              <span>Email</span>
            </a>
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              <WhatsAppIcon className="icon-xs" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </aside>
    </header>
  )
}
