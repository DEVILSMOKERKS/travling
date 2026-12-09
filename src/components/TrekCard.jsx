import { Link } from 'react-router-dom'
import Button from './Button.jsx'
import { CalendarIcon, ClockIcon, HeartIcon, MountainIcon, StarIcon, WhatsAppIcon } from './Icons.jsx'
import { buildTrekWhatsAppMessage, buildWhatsAppUrl } from '../config/siteConfig.js'
import { useTravel } from '../context/travelStore.js'
import { defaultFallbackImage } from '../data/trekCatalog.js'
import { trackLeadClick } from '../utils/leadTracker.js'

function getDifficultyTone(difficulty = '') {
  const value = difficulty.toLowerCase()
  if (value.includes('difficult') || value.includes('challenging')) return 'hard'
  if (value.includes('moderate') && !value.includes('easy')) return 'moderate'
  if (value.includes('easy') && value.includes('moderate')) return 'moderate-easy'
  return 'easy'
}

export function TrekCardSkeleton() {
  return (
    <div className="trek-card trek-card-skeleton" aria-hidden="true">
      <div className="skeleton-media" />
      <div className="trek-card-body">
        <div className="skeleton-line skeleton-sm" />
        <div className="skeleton-line skeleton-lg" />
        <div className="skeleton-line skeleton-md" />
        <div className="skeleton-line skeleton-md" />
        <div className="skeleton-pills">
          <span className="skeleton-pill" />
          <span className="skeleton-pill" />
          <span className="skeleton-pill" />
        </div>
        <div className="skeleton-actions">
          <span className="skeleton-btn" />
          <span className="skeleton-btn" />
        </div>
      </div>
    </div>
  )
}

export default function TrekCard({ trek }) {
  const { isSaved, toggleSaved } = useTravel()
  const saved = isSaved(trek.slug)
  const tone = getDifficultyTone(trek.difficulty)
  const whatsappUrl = buildWhatsAppUrl(buildTrekWhatsAppMessage(trek))
  const priceText = trek.price_mode === 'on_request' || !trek.price
    ? 'Price on request'
    : `₹${Number(trek.price).toLocaleString('en-IN')}`

  const nextBatch = trek.batches?.[0]
  const seatsLeft = nextBatch
    ? Math.max(0, (nextBatch.total_seats || 12) - (nextBatch.booked_seats || 0))
    : trek.availableSeats

  return (
    <article className="trek-card">
      <div className="trek-media-shell">
        <Link className="trek-image-wrap" to={`/treks/${trek.slug}`} aria-label={`View details for ${trek.name}`}>
          <img
            src={trek.cover_image || defaultFallbackImage}
            alt={`${trek.name} in ${trek.destination || 'the Himalayas'}`}
            width="640"
            height="480"
            loading="lazy"
            decoding="async"
          />
          <div className="trek-image-gradient" aria-hidden="true" />
          <div className="trek-card-badges">
            <div className="trek-card-badge-group">
              {trek.featured && <span className="badge badge-featured">Popular</span>}
              {trek.category && <span className="badge badge-glass">{trek.category}</span>}
            </div>
            <span className={`badge badge-difficulty badge-${tone}`}>{trek.difficulty || 'Moderate'}</span>
          </div>
          {nextBatch && (
            <div className="trek-image-footer-pill">
              <span>Next: {nextBatch.departure_date}</span>
              {seatsLeft != null && <strong>{seatsLeft} seats left</strong>}
            </div>
          )}
        </Link>

        <button
          type="button"
          className={`trek-wishlist-btn ${saved ? 'is-saved' : ''}`}
          onClick={() => {
            if (!saved) {
              trackLeadClick({
                action: 'wishlist_save',
                source: 'Trek Card Heart Button',
                trekName: trek.name,
                notifyEmail: false,
              })
            }
            toggleSaved(trek.slug)
          }}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${trek.name} from bucket list` : `Save ${trek.name} to bucket list`}
          title={saved ? 'Saved in Bucket List' : 'Save to Bucket List'}
        >
          <HeartIcon className="icon-xs" filled={saved} />
        </button>
      </div>

      <div className="trek-card-body">
        <div className="trek-card-topmeta">
          <span className="trek-region">{trek.destination || 'Himalayas'}</span>
          <span className="trek-rating" aria-label={`Rated ${trek.rating || 4.8} out of 5`}>
            <StarIcon className="icon-xs" />
            <span>{Number(trek.rating || 4.8).toFixed(1)}</span>
            {trek.reviewCount ? <small>({trek.reviewCount})</small> : null}
          </span>
        </div>

        <h3 className="trek-card-title">
          <Link to={`/treks/${trek.slug}`}>{trek.name}</Link>
        </h3>

        <p className="trek-description">{trek.short_description}</p>

        <dl className="trek-specs-grid">
          <div className="trek-spec-item">
            <dt><ClockIcon className="icon-xs" /> Duration</dt>
            <dd>{trek.days ? `${trek.days} Days` : 'Flexible'}</dd>
          </div>
          <div className="trek-spec-item">
            <dt><MountainIcon className="icon-xs" /> Altitude</dt>
            <dd>{trek.altitude || '—'}</dd>
          </div>
          <div className="trek-spec-item">
            <dt><CalendarIcon className="icon-xs" /> Season</dt>
            <dd>{trek.best_season || 'Seasonal'}</dd>
          </div>
        </dl>

        <div className="trek-card-bottom">
          <div className="trek-price-row">
            <span className="trek-price-label">Package from</span>
            <div className="trek-price-value">
              <strong>{priceText}</strong>
              {trek.price && trek.price_mode !== 'on_request' && <span>/ person</span>}
            </div>
          </div>

          <div className="trek-card-actions">
            <Button variant="secondary" size="sm" to={`/treks/${trek.slug}`}>
              Explore Trip
            </Button>
            <Button
              variant="whatsapp"
              size="sm"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Enquire on WhatsApp about ${trek.name}`}
              onClick={() =>
                trackLeadClick({
                  action: 'whatsapp_click',
                  source: 'Trek Card WhatsApp Button',
                  trekName: trek.name,
                })
              }
            >
              <WhatsAppIcon className="icon-sm" />
              <span>WhatsApp</span>
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
