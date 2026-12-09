import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../components/Button.jsx'
import ElevationProfile from '../components/ElevationProfile.jsx'
import {
  CalendarIcon,
  ClockIcon,
  HeartIcon,
  MapPinIcon,
  MountainIcon,
  StarIcon,
  WhatsAppIcon,
} from '../components/Icons.jsx'
import InquiryForm from '../components/InquiryForm.jsx'
import LightboxModal from '../components/LightboxModal.jsx'
import TrekCard from '../components/TrekCard.jsx'
import { buildTrekWhatsAppMessage, buildWhatsAppUrl } from '../config/siteConfig.js'
import { useTravel } from '../context/travelStore.js'
import { defaultFallbackImage, enrichTrek, seededTreks } from '../data/trekCatalog.js'
import { trackLeadClick } from '../utils/leadTracker.js'

function readPackList(slug) {
  try {
    const saved = localStorage.getItem(`ht_pack_${slug}`)
    const parsed = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export default function TrekDetailPage({ treks = [] }) {
  const { slug } = useParams()
  const { isSaved, toggleSaved } = useTravel()
  const [trek, setTrek] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryToken, setRetryToken] = useState(0)
  const [openDay, setOpenDay] = useState(1)
  const [selectedBatchId, setSelectedBatchId] = useState('')
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [gearBySlug, setGearBySlug] = useState({})

  const checkedGear = gearBySlug[slug] ?? readPackList(slug)

  const toggleGearItem = (idx) => {
    setGearBySlug((prev) => {
      const current = prev[slug] ?? readPackList(slug)
      const next = current.includes(idx) ? current.filter((item) => item !== idx) : [...current, idx]
      try {
        localStorage.setItem(`ht_pack_${slug}`, JSON.stringify(next))
      } catch {
        // Ignore storage error
      }
      return { ...prev, [slug]: next }
    })
  }

  useEffect(() => {
    let active = true
    async function fetchDetail() {
      try {
        const res = await fetch(`/api/treks/${encodeURIComponent(slug)}`)
        const contentType = res.headers.get('content-type') || ''
        if (!active) return
        if (res.status === 404 && !contentType.includes('application/json')) {
          const localMatch = seededTreks.find((item) => item.slug === slug)
          if (!localMatch) throw new Error('Trek not found')
          setTrek(localMatch)
          return
        }
        if (res.status === 404) {
          const localMatch = seededTreks.find((item) => item.slug === slug)
          if (localMatch) {
            setTrek(localMatch)
            return
          }
          throw new Error('Trek not found')
        }
        if (!res.ok) throw new Error('Unable to load trek details')
        const data = await res.json()
        if (active) setTrek(enrichTrek(data))
      } catch (err) {
        if (!active) return
        const localMatch = seededTreks.find((item) => item.slug === slug)
        if (localMatch && err.message !== 'Trek not found') {
          setTrek(localMatch)
        } else {
          setError(err.message || 'Could not load trek details')
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    void fetchDetail()
    return () => { active = false }
  }, [slug, retryToken])

  const loadTrek = () => {
    setLoading(true)
    setError('')
    setRetryToken((n) => n + 1)
  }

  useEffect(() => {
    if (!trek) return
    document.title = `${trek.name} | Himalayan Trails`
  }, [trek])

  if (loading) {
    return (
      <main className="detail-page detail-loading-wrap">
        <div className="container">
          <div className="skeleton-hero" />
          <div className="skeleton-detail-grid">
            <div className="skeleton-box" />
            <div className="skeleton-box" />
          </div>
        </div>
      </main>
    )
  }

  if (error || !trek) {
    return (
      <main className="detail-page detail-error-wrap">
        <div className="container">
          <div className="state-card state-error">
            <h1>{error === 'Trek not found' ? 'Trek not found' : 'Could not load this trek'}</h1>
            <p>{error || 'The trek you requested could not be found.'}</p>
            <div className="state-actions">
              <Button variant="primary" size="md" to="/treks">Browse All Treks</Button>
              {error !== 'Trek not found' && (
                <Button variant="secondary" size="md" onClick={loadTrek}>Retry</Button>
              )}
            </div>
          </div>
        </div>
      </main>
    )
  }

  const allTreks = treks.length ? treks : seededTreks
  const relatedTreks = allTreks.filter((item) => item.slug !== trek.slug).slice(0, 3)
  const whatsappUrl = buildWhatsAppUrl(buildTrekWhatsAppMessage(trek))
  const priceText = trek.price_mode === 'on_request' || !trek.price
    ? 'Price on request'
    : `₹${Number(trek.price).toLocaleString('en-IN')}`
  const gallery = trek.gallery?.length
    ? trek.gallery
    : [{ src: trek.cover_image || defaultFallbackImage, alt: trek.name, caption: trek.destination }]

  return (
    <main className="detail-page">
      <section className="detail-hero-section">
        <img
          src={trek.cover_image || defaultFallbackImage}
          alt={`${trek.name} mountain panorama`}
          className="detail-hero-bg"
          width="1600"
          height="900"
          fetchPriority="high"
        />
        <div className="detail-hero-overlay" aria-hidden="true" />
        <div className="container detail-hero-inner">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/treks">Treks</Link>
            <span aria-hidden="true">/</span>
            <span>{trek.name}</span>
          </nav>

          <div className="detail-hero-badges">
            <span className="badge badge-featured">{trek.difficulty || 'Moderate'}</span>
            <span className="badge badge-glass">
              <StarIcon className="icon-xs" /> {Number(trek.rating || 4.8).toFixed(1)} ({trek.reviewCount || 64} reviews)
            </span>
            {trek.destination && <span className="badge badge-glass">{trek.destination}</span>}
          </div>

          <h1>{trek.name}</h1>
          <p className="detail-hero-subtitle">{trek.short_description}</p>

          <div className="detail-hero-cta-row">
            <div className="detail-hero-price-box">
              <span>Starting price</span>
              <strong>{priceText}</strong>
              {trek.price && trek.price_mode !== 'on_request' && <small>per person (+{trek.gst_percent || 5}% GST)</small>}
            </div>
            <div className="detail-hero-buttons">
              <Button variant="primary" size="lg" href="#inquiry">
                Book / Enquire Now
              </Button>
              <Button
                variant="whatsapp"
                size="lg"
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  trackLeadClick({
                    action: 'whatsapp_click',
                    source: 'Trek Detail Hero WhatsApp',
                    trekName: trek.name,
                  })
                }
              >
                <WhatsAppIcon className="icon-sm" />
                <span>Enquire on WhatsApp</span>
              </Button>
              <Button
                variant="ghost"
                size="lg"
                onClick={() => toggleSaved(trek.slug)}
                aria-pressed={isSaved(trek.slug)}
              >
                <HeartIcon className="icon-sm" filled={isSaved(trek.slug)} />
                <span>{isSaved(trek.slug) ? 'Saved' : 'Save Trip'}</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="detail-facts-strip" aria-label="Key trek facts">
        <div className="container detail-facts-grid">
          <div className="detail-fact-item">
            <ClockIcon className="icon-sm" />
            <div>
              <span>Duration</span>
              <strong>{trek.nights ?? '—'} Nights / {trek.days ?? '—'} Days</strong>
            </div>
          </div>
          <div className="detail-fact-item">
            <MountainIcon className="icon-sm" />
            <div>
              <span>Max Altitude</span>
              <strong>{trek.altitude || '—'}</strong>
            </div>
          </div>
          <div className="detail-fact-item">
            <CalendarIcon className="icon-sm" />
            <div>
              <span>Best Season</span>
              <strong>{trek.best_season || 'Seasonal'}</strong>
            </div>
          </div>
          <div className="detail-fact-item">
            <MapPinIcon className="icon-sm" />
            <div>
              <span>Pickup Hub</span>
              <strong>{trek.starting_point || 'On request'}</strong>
            </div>
          </div>
          <div className="detail-fact-item">
            <span className="temp-badge" aria-hidden="true">°C</span>
            <div>
              <span>Temperature</span>
              <strong>{trek.temperature || 'Varies by season'}</strong>
            </div>
          </div>
        </div>
      </section>

      <div className="container detail-main-layout">
        <div className="detail-primary-col">
          <section className="detail-card" id="overview">
            <p className="eyebrow">Trek Overview</p>
            <h2>About {trek.name}</h2>
            <p className="detail-body-text">{trek.full_description || trek.short_description}</p>

            <div className="detail-info-callouts">
              <div className="info-callout">
                <h3>Best Time to Visit</h3>
                <p>{trek.best_season} — trail weather, snow depth, and visibility are at their most rewarding in this window.</p>
              </div>
              <div className="info-callout">
                <h3>Fitness Required</h3>
                <p>{trek.fitnessRequired}</p>
              </div>
            </div>
          </section>

          <section className="detail-card" aria-labelledby="gallery-heading">
            <p className="eyebrow">Trail Gallery</p>
            <h2 id="gallery-heading">Views along the route</h2>
            <div className="detail-gallery-grid">
              {gallery.map((photo, index) => (
                <button
                  key={photo.src + index}
                  type="button"
                  className="detail-gallery-thumb"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Open ${photo.alt} in full view`}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width="480"
                    height="360"
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              ))}
            </div>
          </section>

          {trek.itinerary?.length > 0 && (
            <section className="detail-card" id="itinerary">
              <p className="eyebrow">Day-by-Day Plan</p>
              <h2>Detailed Itinerary</h2>
              <ElevationProfile itinerary={trek.itinerary} maxAltitude={trek.altitude} />
              <div className="itinerary-accordion">
                {trek.itinerary.map((day) => {
                  const isOpen = openDay === day.day_number
                  return (
                    <div className={`itinerary-item ${isOpen ? 'is-open' : ''}`} key={day.id || day.day_number}>
                      <h3>
                        <button
                          type="button"
                          className="itinerary-trigger"
                          aria-expanded={isOpen}
                          aria-controls={`day-panel-${day.day_number}`}
                          onClick={() => setOpenDay(isOpen ? null : day.day_number)}
                        >
                          <span className="day-badge">Day {String(day.day_number).padStart(2, '0')}</span>
                          <span className="day-title-group">
                            <strong>{day.title}</strong>
                            {day.route && <small>{day.route}</small>}
                          </span>
                          <span className="faq-plus" aria-hidden="true" />
                        </button>
                      </h3>
                      <div id={`day-panel-${day.day_number}`} className="itinerary-panel" hidden={!isOpen}>
                        <p>{day.description}</p>
                        <div className="day-meta-pills">
                          {day.altitude && <span><strong>Altitude:</strong> {day.altitude}</span>}
                          {day.trek_distance && <span><strong>Trek:</strong> {day.trek_distance} {day.trek_duration ? `(${day.trek_duration})` : ''}</span>}
                          {day.drive_distance && <span><strong>Drive:</strong> {day.drive_distance} {day.drive_duration ? `(${day.drive_duration})` : ''}</span>}
                          {day.meals && <span><strong>Meals:</strong> {day.meals}</span>}
                          {day.accommodation && <span><strong>Stay:</strong> {day.accommodation}</span>}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {trek.batches?.length > 0 && (
            <section className="detail-card" id="batches">
              <p className="eyebrow">Upcoming Departures</p>
              <h2>Available Group Dates</h2>
              <div className="batches-list">
                {trek.batches.map((batch) => {
                  const seatsLeft = Math.max(0, (batch.total_seats || 12) - (batch.booked_seats || 0))
                  const isSelected = String(batch.id) === String(selectedBatchId)
                  return (
                    <div className={`batch-row ${isSelected ? 'is-selected' : ''}`} key={batch.id}>
                      <div>
                        <strong>{batch.departure_date}{batch.return_date ? ` → ${batch.return_date}` : ''}</strong>
                        <p>{batch.notes || 'Small-group departure'} · {seatsLeft} seats left</p>
                      </div>
                      <div className="batch-row-actions">
                        <span className="badge badge-batch">{batch.status || 'Open'}</span>
                        <Button
                          variant={isSelected ? 'primary' : 'secondary'}
                          size="sm"
                          onClick={() => {
                            setSelectedBatchId(String(batch.id))
                            document.getElementById('inquiry')?.scrollIntoView({ behavior: 'smooth' })
                          }}
                        >
                          {isSelected ? 'Selected' : 'Select Date'}
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          <section className="detail-card">
            <p className="eyebrow">Trip Logistics</p>
            <h2>Inclusions, Exclusions &amp; Packing</h2>
            <div className="logistics-grid">
              <div className="logistics-box logistics-in">
                <h3>What’s Included</h3>
                <ul>
                  {(trek.inclusions || []).map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </div>
              <div className="logistics-box logistics-out">
                <h3>What’s Excluded</h3>
                <ul>
                  {(trek.exclusions || []).map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </div>
            </div>

            {trek.thingsToCarry?.length > 0 && (
              <div className="carry-section">
                <div className="carry-header">
                  <h3>Interactive Packing Checklist</h3>
                  <span className="carry-progress-badge">
                    {checkedGear.filter((idx) => idx < trek.thingsToCarry.length).length} / {trek.thingsToCarry.length} packed
                  </span>
                </div>
                <div className="carry-checklist">
                  {trek.thingsToCarry.map((item, i) => {
                    const isChecked = checkedGear.includes(i)
                    return (
                      <label key={i} className={`carry-check-item ${isChecked ? 'is-checked' : ''}`}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleGearItem(i)}
                        />
                        <span>{item}</span>
                      </label>
                    )
                  })}
                </div>
              </div>
            )}

            {trek.policies?.length > 0 && (
              <div className="policy-notes">
                <h3>Important Trail Notes</h3>
                {trek.policies.map((policy, i) => <p key={i}>{policy}</p>)}
              </div>
            )}
          </section>

          <section className="detail-card" aria-labelledby="reviews-heading">
            <p className="eyebrow">Trekker Feedback</p>
            <h2 id="reviews-heading">Verified Reviews</h2>
            <div className="detail-reviews-list">
              {(trek.reviews || []).map((rev) => (
                <article className="detail-review-item" key={rev.id}>
                  <div className="testimonial-stars" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, idx) => <StarIcon key={idx} className="icon-xs" />)}
                  </div>
                  <p>“{rev.comment}”</p>
                  <footer>
                    <strong>{rev.author}</strong> · <span>{rev.city}</span> · <small>{rev.date}</small>
                  </footer>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="detail-sidebar-col" id="inquiry">
          <div className="detail-sticky-aside">
            <InquiryForm
              trek={trek}
              selectedBatchId={selectedBatchId}
              heading={`Enquire about ${trek.name}`}
            />
          </div>
        </aside>
      </div>

      {relatedTreks.length > 0 && (
        <section className="section related-treks-section" aria-labelledby="related-heading">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Keep Exploring</p>
                <h2 id="related-heading">Similar Himalayan Treks</h2>
              </div>
              <Button variant="secondary" size="sm" to="/treks">
                View All Treks
              </Button>
            </div>
            <div className="trek-grid">
              {relatedTreks.map((item) => (
                <TrekCard key={item.slug} trek={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="mobile-sticky-book-bar" role="region" aria-label="Quick trek booking actions">
        <div className="mobile-book-price">
          <span>From</span>
          <strong>{priceText}</strong>
        </div>
        <div className="mobile-book-buttons">
          <Button
            variant="whatsapp"
            size="sm"
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              trackLeadClick({
                action: 'whatsapp_click',
                source: 'Mobile Sticky Bar WhatsApp',
                trekName: trek.name,
              })
            }
          >
            <WhatsAppIcon className="icon-xs" />
            <span>WhatsApp</span>
          </Button>
          <Button variant="primary" size="sm" href="#inquiry">
            Book / Enquire
          </Button>
        </div>
      </div>

      <LightboxModal
        images={gallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </main>
  )
}
