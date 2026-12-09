import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from './Button.jsx'
import { BrandLogoMark, ClockIcon, MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from './Icons.jsx'
import { buildWhatsAppUrl, getContactInfo } from '../config/siteConfig.js'
import { trackLeadClick } from '../utils/leadTracker.js'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer({ settings = {}, treks = [] }) {
  const contact = getContactInfo(settings)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterStatus, setNewsletterStatus] = useState('')

  const popularTreks = treks.slice(0, 4)

  const handleNewsletterSubmit = (event) => {
    event.preventDefault()
    const trimmed = newsletterEmail.trim()
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterStatus('Please enter a valid email address.')
      return
    }
    trackLeadClick({
      action: 'newsletter_signup',
      source: 'Footer Newsletter Form',
      email: trimmed,
      message: 'Subscribed for seasonal Himalayan trek dates & offers',
    })
    setNewsletterStatus('Subscribed! Watch your inbox for seasonal Himalayan trek dates.')
    setNewsletterEmail('')
  }

  return (
    <footer className="site-footer" id="footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-col footer-brand-col">
            <Link className="brand footer-brand" to="/">
              <span className="brand-mark" aria-hidden="true">
                <BrandLogoMark className="brand-logo-svg" />
              </span>
              <span>{contact.siteName}</span>
            </Link>
            <p className="footer-tagline">
              Thoughtful, safety-first Himalayan treks led by certified local mountain guides across Uttarakhand, Himachal Pradesh, Kashmir &amp; Sikkim.
            </p>
            <div className="footer-socials" aria-label="Social links">
              <a href={contact.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                Instagram
              </a>
              <a href={contact.social.youtube} target="_blank" rel="noreferrer" aria-label="YouTube">
                YouTube
              </a>
              <a href={contact.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                Facebook
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/treks">All Treks</Link></li>
              <li><Link to="/why-us">Why Choose Us</Link></li>
              <li><Link to="/faqs">FAQs</Link></li>
              <li><Link to="/contact">Contact &amp; Enquiries</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Popular Treks</h4>
            <ul className="footer-links">
              {popularTreks.length ? (
                popularTreks.map((trek) => (
                  <li key={trek.slug}>
                    <Link to={`/treks/${trek.slug}`}>{trek.name}</Link>
                  </li>
                ))
              ) : (
                <>
                  <li><Link to="/treks/kuari-pass-trek">Kuari Pass Trek</Link></li>
                  <li><Link to="/treks/kedarkantha-trek">Kedarkantha Trek</Link></li>
                  <li><Link to="/treks/valley-of-flowers-trek">Valley of Flowers</Link></li>
                  <li><Link to="/treks/hampta-pass-trek">Hampta Pass Trek</Link></li>
                </>
              )}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact Us</h4>
            <ul className="footer-contact-list">
              <li>
                <PhoneIcon className="icon-xs" />
                <a href={`tel:${contact.phoneHref}`}>{contact.phoneDisplay}</a>
              </li>
              <li>
                <MailIcon className="icon-xs" />
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>
                <WhatsAppIcon className="icon-xs" />
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    trackLeadClick({
                      action: 'whatsapp_click',
                      source: 'Footer Contact WhatsApp',
                    })
                  }
                >
                  Chat on WhatsApp
                </a>
              </li>
              <li>
                <MapPinIcon className="icon-xs" />
                <span>{contact.address}</span>
              </li>
              <li>
                <ClockIcon className="icon-xs" />
                <span>{contact.officeHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-newsletter">
          <div className="footer-newsletter-copy">
            <strong>Get seasonal trek dates &amp; early-bird openings</strong>
            <p>No spam — just trail conditions, winter snow alerts, and new departures.</p>
          </div>
          <form className="footer-newsletter-form" onSubmit={handleNewsletterSubmit} noValidate>
            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
            <input
              id="newsletter-email"
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              autoComplete="email"
            />
            <Button variant="primary" size="md" type="submit">
              Subscribe
            </Button>
          </form>
          {newsletterStatus && (
            <p className="footer-newsletter-status" role="status" aria-live="polite">
              {newsletterStatus}
            </p>
          )}
        </div>

        <div className="footer-bottom">
          <span>© {CURRENT_YEAR} {contact.siteName}. All rights reserved.</span>
          <span>Leave No Trace · Certified Local Mountain Teams</span>
        </div>
      </div>
    </footer>
  )
}
