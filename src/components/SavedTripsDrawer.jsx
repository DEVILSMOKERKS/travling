import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from './Button.jsx'
import { ArrowRightIcon, CloseIcon, HeartIcon, MapPinIcon, MountainIcon, WhatsAppIcon } from './Icons.jsx'
import { buildWhatsAppUrl } from '../config/siteConfig.js'
import { useTravel } from '../context/travelStore.js'
import { defaultFallbackImage } from '../data/trekCatalog.js'

export default function SavedTripsDrawer({ treks = [] }) {
  const { savedSlugs, tripRequests, drawerOpen, setDrawerOpen, toggleSaved, clearTripRequests } = useTravel()
  const [tab, setTab] = useState('saved')

  const savedTreks = savedSlugs
    .map((slug) => treks.find((t) => t.slug === slug))
    .filter(Boolean)

  useEffect(() => {
    if (!drawerOpen) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerOpen, setDrawerOpen])

  if (!drawerOpen) return null

  const compareWhatsApp = buildWhatsAppUrl(
    `Hi Himalayan Trails! I shortlisted these treks and would like help choosing:\n${savedTreks
      .map((t) => `• ${t.name} (${t.days}D, ${t.difficulty})`)
      .join('\n')}`
  )

  return (
    <div
      className="saved-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="My Trips & Saved Bucket List"
      onClick={(e) => {
        if (e.target === e.currentTarget) setDrawerOpen(false)
      }}
    >
      <aside className="saved-drawer">
        <div className="saved-drawer-header">
          <div>
            <p className="eyebrow">Your Travel Planner</p>
            <h2>My Trips &amp; Shortlist</h2>
          </div>
          <button
            type="button"
            className="saved-drawer-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close planner"
          >
            <CloseIcon className="icon-sm" />
          </button>
        </div>

        <div className="saved-drawer-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'saved'}
            className={`saved-tab ${tab === 'saved' ? 'is-active' : ''}`}
            onClick={() => setTab('saved')}
          >
            Bucket List ({savedTreks.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'requests'}
            className={`saved-tab ${tab === 'requests' ? 'is-active' : ''}`}
            onClick={() => setTab('requests')}
          >
            My Requests ({tripRequests.length})
          </button>
        </div>

        <div className="saved-drawer-body">
          {tab === 'saved' ? (
            savedTreks.length > 0 ? (
              <div className="saved-list">
                {savedTreks.map((trek) => (
                  <article className="saved-item-card" key={trek.slug}>
                    <img
                      src={trek.cover_image || defaultFallbackImage}
                      alt={trek.name}
                      width="112"
                      height="90"
                    />
                    <div className="saved-item-info">
                      <span className="saved-item-region">
                        <MapPinIcon className="icon-xs" /> {trek.destination}
                      </span>
                      <Link
                        to={`/treks/${trek.slug}`}
                        className="saved-item-title"
                        onClick={() => setDrawerOpen(false)}
                      >
                        {trek.name}
                      </Link>
                      <div className="saved-item-meta">
                        <span>{trek.days} Days</span>
                        <span>·</span>
                        <span>{trek.altitude}</span>
                        <span>·</span>
                        <strong>
                          {trek.price ? `₹${Number(trek.price).toLocaleString('en-IN')}` : 'On Request'}
                        </strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="saved-remove-btn"
                      onClick={() => toggleSaved(trek.slug)}
                      aria-label={`Remove ${trek.name} from saved list`}
                      title="Remove"
                    >
                      <CloseIcon className="icon-xs" />
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="saved-empty-state">
                <div className="saved-empty-icon">
                  <HeartIcon className="icon-md" />
                </div>
                <h3>Your bucket list is empty</h3>
                <p>Tap the heart icon on any expedition to save and compare routes side-by-side.</p>
                <Button variant="primary" size="md" to="/treks" onClick={() => setDrawerOpen(false)}>
                  <span>Discover Treks</span>
                  <ArrowRightIcon className="icon-xs" />
                </Button>
              </div>
            )
          ) : tripRequests.length > 0 ? (
            <div className="saved-list">
              {tripRequests.map((req) => (
                <article className="request-receipt-card" key={req.id}>
                  <div className="request-receipt-top">
                    <span className="badge badge-featured">{req.id}</span>
                    <span className="request-status-pill">{req.mode === 'whatsapp' ? 'Sent via WhatsApp' : 'Confirmed Request'}</span>
                  </div>
                  <h3>{req.trekName || 'Custom Himalayan Trip'}</h3>
                  <p className="request-receipt-meta">
                    {req.travelers} Traveller{Number(req.travelers) === 1 ? '' : 's'}
                    {req.travelDate ? ` · ${req.travelDate}` : ''}
                    {req.estimatedTotal ? ` · Est. ₹${Number(req.estimatedTotal).toLocaleString('en-IN')}` : ''}
                  </p>
                  {req.addons?.length > 0 && (
                    <p className="request-receipt-addons">Add-ons: {req.addons.join(', ')}</p>
                  )}
                </article>
              ))}
              <button type="button" className="filter-reset-link" onClick={clearTripRequests}>
                Clear local request history
              </button>
            </div>
          ) : (
            <div className="saved-empty-state">
              <div className="saved-empty-icon">
                <MountainIcon className="icon-md" />
              </div>
              <h3>No booking requests yet</h3>
              <p>Submit an enquiry on any trek page and your confirmation receipt will appear here.</p>
              <Button variant="primary" size="md" to="/treks" onClick={() => setDrawerOpen(false)}>
                <span>Browse Departures</span>
                <ArrowRightIcon className="icon-xs" />
              </Button>
            </div>
          )}
        </div>

        {tab === 'saved' && savedTreks.length > 0 && (
          <div className="saved-drawer-footer">
            <Button
              variant="whatsapp"
              size="md"
              href={compareWhatsApp}
              target="_blank"
              rel="noreferrer"
              className="w-full"
            >
              <WhatsAppIcon className="icon-sm" />
              <span>Ask Expert About Shortlist ({savedTreks.length})</span>
            </Button>
          </div>
        )}
      </aside>
    </div>
  )
}
