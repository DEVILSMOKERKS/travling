import { useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Button from './components/Button.jsx'
import FaqAccordion from './components/FaqAccordion.jsx'
import FloatingActions from './components/FloatingActions.jsx'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import {
  ArrowRightIcon,
  AwardIcon,
  ClockIcon,
  CloudRainIcon,
  CompassIcon,
  FlowerIcon,
  LeafIcon,
  MailIcon,
  MapPinIcon,
  MountainIcon,
  PhoneIcon,
  SearchIcon,
  ShieldCheckIcon,
  SnowflakeIcon,
  SunIcon,
  UsersIcon,
  WhatsAppIcon,
} from './components/Icons.jsx'
import InquiryForm from './components/InquiryForm.jsx'
import LightboxModal from './components/LightboxModal.jsx'
import SavedTripsDrawer from './components/SavedTripsDrawer.jsx'
import StatsCounter from './components/StatsCounter.jsx'
import TestimonialsSlider from './components/TestimonialsSlider.jsx'
import TrekCard from './components/TrekCard.jsx'
import { buildWhatsAppUrl, getContactInfo } from './config/siteConfig.js'
import { TravelProvider } from './context/TravelContext.jsx'
import { faqsData } from './data/faqs.js'
import {
  enrichTreks,
  galleryShowcase,
  imageByKey,
  seededTreks,
} from './data/trekCatalog.js'
import TrekDetailPage from './pages/TrekDetailPage.jsx'
import TrekListPage from './pages/TrekListPage.jsx'
import { trackLeadClick } from './utils/leadTracker.js'
import './App.css'
import './theme.css'

async function api(path, options = {}) {
  const token = localStorage.getItem('travel_token')
  const headers = { ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json'
  const response = await fetch(path, { ...options, headers })
  if (response.status === 204) return null
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error('Request failed')
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Request failed')
  return data
}

function HeroQuickSearch() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [season, setSeason] = useState('')
  const [duration, setDuration] = useState('')
  const [difficulty, setDifficulty] = useState('')

  const handleSearch = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('search', query.trim())
    if (season) params.set('season', season)
    if (duration) params.set('duration', duration)
    if (difficulty) params.set('difficulty', difficulty)
    const qs = params.toString()
    navigate(qs ? `/treks?${qs}` : '/treks')
  }

  const quickVibes = [
    { label: 'Winter Snow', to: '/treks?season=Winter' },
    { label: 'Beginner Friendly', to: '/treks?difficulty=Easy' },
    { label: 'Weekend Escapes', to: '/treks?duration=1-3' },
    { label: 'Alpine Lakes', to: '/treks?search=Lake' },
    { label: 'Crossover Passes', to: '/treks?search=Pass' },
    { label: 'Monsoon Blooms', to: '/treks?season=Monsoon' },
  ]

  return (
    <div className="hero-search-wrapper">
      <form className="hero-quick-search" onSubmit={handleSearch} role="search" aria-label="Quick trek search">
        <div className="hero-quick-field hero-quick-query">
          <label htmlFor="hero-search-query">Where do you want to go?</label>
          <div className="hero-input-inner">
            <SearchIcon className="icon-xs" />
            <input
              id="hero-search-query"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Kuari Pass, Kedarkantha, Kashmir, Himachal..."
            />
          </div>
        </div>

        <div className="hero-quick-field">
          <label htmlFor="hero-search-season">Travel Season</label>
          <select id="hero-search-season" value={season} onChange={(e) => setSeason(e.target.value)}>
            <option value="">Any season</option>
            <option value="Winter">Winter (Dec–Feb)</option>
            <option value="Spring">Spring (Mar–Apr)</option>
            <option value="Summer">Summer (May–Jun)</option>
            <option value="Monsoon">Monsoon (Jul–Aug)</option>
            <option value="Autumn">Autumn (Sep–Nov)</option>
          </select>
        </div>

        <div className="hero-quick-field">
          <label htmlFor="hero-search-duration">Duration</label>
          <select id="hero-search-duration" value={duration} onChange={(e) => setDuration(e.target.value)}>
            <option value="">Any duration</option>
            <option value="1-3">1–3 Days</option>
            <option value="4-6">4–6 Days</option>
            <option value="7+">7+ Days</option>
          </select>
        </div>

        <div className="hero-quick-field">
          <label htmlFor="hero-search-difficulty">Pace / Level</label>
          <select id="hero-search-difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">All levels</option>
            <option value="Easy">Easy</option>
            <option value="Easy to Moderate">Easy to Moderate</option>
            <option value="Moderate">Moderate</option>
            <option value="Difficult">Difficult</option>
          </select>
        </div>

        <div className="hero-quick-submit">
          <Button variant="primary" size="md" type="submit">
            <span>Find Trips</span>
            <ArrowRightIcon className="icon-xs" />
          </Button>
        </div>
      </form>

      <div className="hero-vibe-chips" aria-label="Popular travel styles">
        <span className="hero-vibe-label">Trending:</span>
        {quickVibes.map((vibe) => (
          <Button key={vibe.label} variant="ghost" size="sm" to={vibe.to} className="hero-vibe-pill">
            {vibe.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

const SEASON_GUIDES = [
  {
    id: 'Winter',
    label: 'Winter',
    months: 'Dec – Feb',
    Icon: SnowflakeIcon,
    headline: 'Crisp snow ridges & frozen alpine lakes',
    tip: 'Expect sub-zero nights, crunchy snow trails, and crystal-clear Garhwal panoramas.',
  },
  {
    id: 'Spring',
    label: 'Spring',
    months: 'Mar – Apr',
    Icon: FlowerIcon,
    headline: 'Blooming rhododendrons & lingering summit snow',
    tip: 'Ideal daytime temperatures with colourful oak forests and high mountain visibility.',
  },
  {
    id: 'Summer',
    label: 'Summer',
    months: 'May – Jun',
    Icon: SunIcon,
    headline: 'High crossover passes & glacier valleys open up',
    tip: 'Escape city heat across Spiti, Rupin Pass, and 14,000+ ft Himalayan amphitheatres.',
  },
  {
    id: 'Monsoon',
    label: 'Monsoon',
    months: 'Jul – Aug',
    Icon: CloudRainIcon,
    headline: 'Emerald meadows & rare Himalayan wildflowers',
    tip: 'Rain-shadow valleys like Kashmir Great Lakes, Hampta Pass, and Valley of Flowers shine.',
  },
  {
    id: 'Autumn',
    label: 'Autumn',
    months: 'Sep – Nov',
    Icon: LeafIcon,
    headline: 'Post-monsoon clarity & golden oak forests',
    tip: 'Sharpest sunrise views of Nanda Devi, Kanchenjunga, and clear starry night skies.',
  },
]

const DESTINATION_CARDS = [
  {
    region: 'Uttarakhand',
    subtitle: 'Garhwal & Kumaon Trails',
    highlights: 'Kuari Pass · Kedarkantha · Valley of Flowers · Roopkund',
    imageKey: 'himalayan-valley',
  },
  {
    region: 'Himachal Pradesh',
    subtitle: 'Kullu, Spiti & Dhauladhar',
    highlights: 'Hampta Pass · Rupin Pass · Bhrigu Lake · Triund',
    imageKey: 'himalayan-river',
  },
  {
    region: 'Jammu & Kashmir',
    subtitle: 'Highland Alpine Lakes',
    highlights: 'Kashmir Great Lakes · Vishansar & Tarsar Meadows',
    imageKey: 'snowy-peaks',
  },
  {
    region: 'West Bengal',
    subtitle: 'Singalila & Kanchenjunga Ridge',
    highlights: 'Sandakphu Phalut · 4 of the World’s 5 Highest Peaks',
    imageKey: 'mountain-village',
  },
]

function HomePage({ treks, settings, faqs }) {
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [activeSeason, setActiveSeason] = useState('Winter')
  const contact = getContactInfo(settings)
  const featuredTreks = treks.filter((t) => t.featured).slice(0, 6)
  const heroPhoto = imageByKey['himalayan-snow-hero'] || imageByKey['snowy-peaks']
  const whyPhoto = imageByKey['mountain-village']

  const destinations = DESTINATION_CARDS.map((dest) => {
    const matching = treks.filter((t) => (t.destination || '').toLowerCase() === dest.region.toLowerCase())
    const prices = matching.map((t) => Number(t.price)).filter((n) => Number.isFinite(n) && n > 0)
    const minPrice = prices.length ? Math.min(...prices) : null
    return {
      ...dest,
      count: matching.length,
      minPrice,
      photo: imageByKey[dest.imageKey] || heroPhoto,
    }
  })

  const seasonGuide = SEASON_GUIDES.find((s) => s.id === activeSeason) || SEASON_GUIDES[0]
  const seasonTreks = treks
    .filter((t) => (t.seasonTags || []).some((tag) => tag.toLowerCase() === activeSeason.toLowerCase()))
    .slice(0, 3)

  const whyPillars = [
    {
      num: '01',
      Icon: AwardIcon,
      title: 'Certified Local Leaders',
      text: 'NIM & HMI mountaineering-certified leaders and local mountain staff who know every pass and weather shift.',
    },
    {
      num: '02',
      Icon: ShieldCheckIcon,
      title: 'Safety Without Shortcuts',
      text: 'Twice-daily SpO2 oximeter checks, portable oxygen cylinders, medical first aid, and gradual acclimatisation schedules.',
    },
    {
      num: '03',
      Icon: UsersIcon,
      title: 'Small Groups (Max 14)',
      text: 'Unrushed trail pacing, twin-sharing alpine tents, and personal support ideal for solo travellers and first-timers.',
    },
    {
      num: '04',
      Icon: LeafIcon,
      title: 'Eco-Friendly & Local First',
      text: 'Strict Leave-No-Trace camping, zero single-use plastics on trails, and partnerships with local Garhwal & Kullu families.',
    },
  ]

  const isDefaultTitle = !contact.heroTitle || contact.heroTitle === 'Walk beyond the ordinary'

  return (
    <main className="home-page">
      <section className="hero-banner">
        <img
          src={heroPhoto.src}
          alt={heroPhoto.alt}
          className="hero-banner-img"
          width="1344"
          height="756"
          fetchPriority="high"
        />
        <video
          className="hero-banner-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={heroPhoto.src}
          aria-hidden="true"
        >
          <source src="/videos/himalayan-snow-4k.mp4" type="video/mp4" />
        </video>
        <div className="hero-banner-overlay" aria-hidden="true" />
        <div className="container hero-banner-content">
          <div className="hero-copy-block">
            <p className="hero-kicker">Curated Himalayan Expeditions · Est. for the Trail</p>
            <h1>
              {isDefaultTitle ? (
                <>
                  Walk beyond the <em>ordinary.</em>
                </>
              ) : (
                contact.heroTitle
              )}
            </h1>
            <p className="hero-subtitle">{contact.heroSubtitle}</p>
            <div className="hero-cta-group">
              <Button variant="primary" size="lg" to="/treks">
                <span>Explore All Expeditions</span>
                <ArrowRightIcon className="icon-xs" />
              </Button>
              <Button
                variant="ghost"
                size="lg"
                href={buildWhatsAppUrl("Hi! I'd like help choosing a Himalayan trek.")}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  trackLeadClick({
                    action: 'whatsapp_click',
                    source: 'Home Hero WhatsApp CTA',
                  })
                }
              >
                <WhatsAppIcon className="icon-sm" />
                <span>Talk to a Trip Expert</span>
              </Button>
            </div>
          </div>

          <HeroQuickSearch />
        </div>
        <svg className="hero-ridge-divider" viewBox="0 0 1440 72" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 72V38l165-16 140 24 210-36 185 32 195-28 235 34 155-22 155 24v22H0Z" fill="#131C3E" />
        </svg>
      </section>

      <StatsCounter />

      <section className="section destinations-section" id="destinations" aria-labelledby="destinations-heading">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Explore By Region</p>
              <h2 id="destinations-heading">Iconic Himalayan Destinations</h2>
            </div>
            <Button variant="secondary" size="sm" to="/treks">
              <span>All Regions</span>
              <ArrowRightIcon className="icon-xs" />
            </Button>
          </div>

          <div className="destinations-grid">
            {destinations.map((dest) => (
              <Button
                key={dest.region}
                to={`/treks?region=${encodeURIComponent(dest.region)}`}
                variant="ghost"
                className="destination-card"
                aria-label={`Explore ${dest.count} treks in ${dest.region}`}
              >
                <img
                  src={dest.photo.src}
                  alt={`${dest.region} Himalayan landscape`}
                  width="560"
                  height="400"
                  loading="lazy"
                  decoding="async"
                />
                <div className="destination-card-overlay" aria-hidden="true" />
                <div className="destination-card-content">
                  <div className="destination-card-top">
                    <span className="destination-count-pill">
                      {dest.count} {dest.count === 1 ? 'Trip' : 'Trips'}
                    </span>
                    {dest.minPrice && (
                      <span className="destination-price-pill">From ₹{dest.minPrice.toLocaleString('en-IN')}</span>
                    )}
                  </div>
                  <h3>{dest.region}</h3>
                  <p className="destination-sub">{dest.subtitle}</p>
                  <span className="destination-highlights">{dest.highlights}</span>
                </div>
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt" id="featured" aria-labelledby="featured-heading">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Handpicked Departures</p>
              <h2 id="featured-heading">Signature Himalayan Expeditions</h2>
            </div>
            <Button variant="secondary" size="sm" to="/treks">
              <span>View All {treks.length} Trips</span>
              <ArrowRightIcon className="icon-xs" />
            </Button>
          </div>

          <div className="trek-grid">
            {(featuredTreks.length ? featuredTreks : treks.slice(0, 6)).map((trek) => (
              <TrekCard key={trek.id || trek.slug} trek={trek} />
            ))}
          </div>
        </div>
      </section>

      <section className="section season-explorer-section" id="seasons" aria-labelledby="season-heading">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Seasonal Travel Calendar</p>
              <h2 id="season-heading">When would you like to travel?</h2>
            </div>
            <Button variant="secondary" size="sm" to={`/treks?season=${encodeURIComponent(activeSeason)}`}>
              <span>All {activeSeason} Treks</span>
              <ArrowRightIcon className="icon-xs" />
            </Button>
          </div>

          <div className="season-tabs-row" role="tablist" aria-label="Filter expeditions by travel season">
            {SEASON_GUIDES.map((season) => {
              const SeasonIcon = season.Icon
              return (
                <button
                  key={season.id}
                  type="button"
                  role="tab"
                  aria-selected={activeSeason === season.id}
                  className={`season-tab-btn ${activeSeason === season.id ? 'is-active' : ''}`}
                  onClick={() => setActiveSeason(season.id)}
                >
                  <span className="season-tab-icon" aria-hidden="true">
                    <SeasonIcon className="icon-sm" />
                  </span>
                  <div>
                    <strong>{season.label}</strong>
                    <span>{season.months}</span>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="season-spotlight-banner">
            <div>
              <h3>{seasonGuide.headline}</h3>
              <p>{seasonGuide.tip}</p>
            </div>
            <Button variant="primary" size="sm" to={`/treks?season=${encodeURIComponent(activeSeason)}`}>
              <span>Browse {activeSeason} Departures</span>
              <ArrowRightIcon className="icon-xs" />
            </Button>
          </div>

          <div className="trek-grid">
            {seasonTreks.map((trek) => (
              <TrekCard key={trek.slug} trek={trek} />
            ))}
          </div>
        </div>
      </section>

      <section className="section why-home-section section-alt" id="why-us" aria-labelledby="why-heading">
        <div className="container why-home-grid">
          <div className="why-home-media">
            <img
              src={whyPhoto.src}
              alt={whyPhoto.alt}
              width="760"
              height="920"
              loading="lazy"
              decoding="async"
            />
            <div className="why-media-floating-badge">
              <CompassIcon className="icon-sm" />
              <div>
                <strong>Rishikesh &amp; Manali Bases</strong>
                <span>1:6 certified staff ratio on every route</span>
              </div>
            </div>
          </div>
          <div className="why-home-copy">
            <p className="eyebrow">Why Choose Himalayan Trails</p>
            <h2 id="why-heading">Built on alpine safety, small batches &amp; local heart.</h2>
            <p className="why-lead">
              Every route is scouted in-season by our base teams in Rishikesh, Dehradun, and Manali so you can focus on the mountains.
            </p>
            <div className="why-pillars-grid">
              {whyPillars.map((pillar) => {
                const PillarIcon = pillar.Icon
                return (
                  <article className="why-pillar-card" key={pillar.num}>
                    <div className="why-pillar-top">
                      <span className="why-pillar-icon" aria-hidden="true">
                        <PillarIcon className="icon-sm" />
                      </span>
                      <span className="why-pillar-num">{pillar.num}</span>
                    </div>
                    <h3>{pillar.title}</h3>
                    <p>{pillar.text}</p>
                  </article>
                )
              })}
            </div>
            <div className="why-home-actions">
              <Button variant="secondary" size="md" to="/why-us">
                <span>Read Our Safety Standards</span>
                <ArrowRightIcon className="icon-xs" />
              </Button>
              <Button variant="primary" size="md" to="/contact">
                <span>Plan a Custom Group Trip</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="section custom-trip-banner-section" aria-labelledby="custom-trip-heading">
        <div className="container">
          <div className="custom-trip-banner">
            <div className="custom-trip-copy">
              <p className="eyebrow eyebrow-light">Private &amp; Group Departures</p>
              <h2 id="custom-trip-heading">Planning a friends, family, or college trek?</h2>
              <p>
                Get custom departure dates, dedicated mountain leaders, flexible pace, and curated homestays across Uttarakhand, Himachal &amp; Kashmir.
              </p>
              <div className="custom-trip-tags">
                <span>Private Guides</span>
                <span>Custom Dates</span>
                <span>Group Discounts (6+)</span>
                <span>Gear Rentals Included</span>
              </div>
            </div>
            <div className="custom-trip-actions">
              <Button variant="primary" size="lg" to="/contact">
                <span>Request Custom Itinerary</span>
                <ArrowRightIcon className="icon-xs" />
              </Button>
              <Button
                variant="whatsapp"
                size="lg"
                href={buildWhatsAppUrl("Hi! I'd like to plan a private/custom group trek in the Himalayas.")}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  trackLeadClick({
                    action: 'custom_trip_click',
                    source: 'Custom Group Banner WhatsApp',
                  })
                }
              >
                <WhatsAppIcon className="icon-sm" />
                <span>Chat for Group Rates</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <TestimonialsSlider />

      <section className="section gallery-home-section" aria-labelledby="home-gallery-heading">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">From the Trail</p>
              <h2 id="home-gallery-heading">Life above the tree line</h2>
            </div>
            <Button variant="secondary" size="sm" to="/treks">
              <span>Pick Your Trail</span>
              <ArrowRightIcon className="icon-xs" />
            </Button>
          </div>

          <div className="home-gallery-grid">
            {galleryShowcase.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                className="home-gallery-card"
                onClick={() => setLightboxIndex(index)}
                aria-label={`Open photo: ${photo.title}`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width="640"
                  height="480"
                  loading="lazy"
                  decoding="async"
                />
                <div className="home-gallery-caption">
                  <strong>{photo.title}</strong>
                  <span>{photo.location}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt faq-home-section" id="faqs" aria-labelledby="home-faqs-heading">
        <div className="container container-narrow">
          <div className="section-heading section-heading-center">
            <div>
              <p className="eyebrow">Good to Know</p>
              <h2 id="home-faqs-heading">Frequently Asked Questions</h2>
              <p className="section-subcopy">
                Quick answers on fitness, bookings, permits, gear, and high-altitude safety.
              </p>
            </div>
          </div>

          <FaqAccordion items={faqs} limit={6} showViewAll includeSchema />
        </div>
      </section>

      <LightboxModal
        images={galleryShowcase}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </main>
  )
}

function WhyUsPage() {
  const heroImg = imageByKey['snowy-peaks']
  const villageImg = imageByKey['mountain-village']

  const principles = [
    ['01', 'Local by nature', 'Our leaders and mountain staff know these trails, seasons, and Garhwali & Himachali communities from lived experience.'],
    ['02', 'Small groups, real care', 'Capped at 12–14 trekkers per batch so everyone moves at a sustainable pace with 1:6 staff support.'],
    ['03', 'Safety without shortcuts', 'Twice-daily pulse-oximeter checks, portable oxygen, wilderness first-aid kits, and conservative turnaround rules.'],
    ['04', 'Leave-no-trace mountain ethic', 'Zero single-use plastics, packed-out camp waste, and solar/fuel-efficient base kitchens.'],
  ]

  return (
    <main className="why-page">
      <section className="catalog-banner">
        <img
          src={heroImg.src}
          alt={heroImg.alt}
          className="catalog-banner-bg"
          width="1600"
          height="900"
          fetchPriority="high"
        />
        <div className="catalog-banner-overlay" aria-hidden="true" />
        <div className="container catalog-banner-content">
          <p className="eyebrow eyebrow-light">Why Himalayan Trails</p>
          <h1>Go farther. Trek safer.</h1>
          <p>We make room for the mountains to change your perspective—backed by rigorous alpine safety.</p>
        </div>
      </section>

      <StatsCounter />

      <section className="section">
        <div className="container why-home-grid">
          <div className="why-home-media">
            <img src={villageImg.src} alt={villageImg.alt} width="760" height="920" loading="lazy" decoding="async" />
          </div>
          <div className="why-home-copy">
            <p className="eyebrow">Our Guiding Principles</p>
            <h2>The route matters. So does how you travel it.</h2>
            <div className="why-pillars-grid why-pillars-single">
              {principles.map(([num, title, text]) => (
                <article className="why-pillar-card" key={num}>
                  <span className="why-pillar-num">{num}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
            <div className="why-home-actions">
              <Button variant="primary" size="md" to="/treks">
                <span>Explore All Treks</span>
                <ArrowRightIcon className="icon-xs" />
              </Button>
              <Button variant="secondary" size="md" to="/contact">
                Talk to Our Team
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

function FaqsPage({ faqs }) {
  return (
    <main className="faqs-page">
      <section className="page-header-band">
        <div className="container">
          <p className="eyebrow eyebrow-light">Everything You Need Before Trailhead</p>
          <h1>Frequently Asked Questions</h1>
          <p>Browse by topic—booking, fitness preparation, safety &amp; AMS, packing gear, and cancellations.</p>
        </div>
      </section>

      <section className="section">
        <div className="container container-narrow">
          <FaqAccordion items={faqs} showCategories includeSchema />
        </div>
      </section>
    </main>
  )
}

function ContactPage({ settings, treks }) {
  const contact = getContactInfo(settings)
  const whatsappUrl = buildWhatsAppUrl("Hi! I'd like to enquire about upcoming Himalayan treks.")

  return (
    <main className="contact-page-wrap">
      <section className="page-header-band">
        <div className="container">
          <p className="eyebrow eyebrow-light">Plan With Real Mountain Experts</p>
          <h1>Contact &amp; Trek Enquiries</h1>
          <p>Questions about trail fitness, snow conditions, group bookings, or gear rentals? Reach us directly.</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid-layout">
          <div className="contact-info-stack">
            <div className="contact-dark-card">
              <p className="eyebrow eyebrow-light">Direct Channels</p>
              <h2>Speak with our trek desk</h2>
              <p className="contact-card-sub">Fastest replies on WhatsApp during trail seasons.</p>

              <Button variant="whatsapp" size="lg" href={whatsappUrl} target="_blank" rel="noreferrer" className="w-full">
                <WhatsAppIcon className="icon-sm" />
                <span>Chat on WhatsApp</span>
              </Button>

              <ul className="contact-methods-list">
                <li>
                  <PhoneIcon className="icon-sm" />
                  <div>
                    <span>Call Us</span>
                    <a href={`tel:${contact.phoneHref}`}>{contact.phoneDisplay}</a>
                  </div>
                </li>
                <li>
                  <MailIcon className="icon-sm" />
                  <div>
                    <span>Email Us</span>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </div>
                </li>
                <li>
                  <MapPinIcon className="icon-sm" />
                  <div>
                    <span>Base Office</span>
                    <strong>{contact.address}</strong>
                  </div>
                </li>
                <li>
                  <ClockIcon className="icon-sm" />
                  <div>
                    <span>Office Hours</span>
                    <strong>{contact.officeHours}</strong>
                  </div>
                </li>
              </ul>
            </div>

            <div className="contact-map-card">
              <div className="contact-map-header">
                <h3>Find our Rishikesh Base</h3>
                <a href={contact.mapDirectionsUrl} target="_blank" rel="noreferrer">
                  Open in Maps ↗
                </a>
              </div>
              <iframe
                title="Himalayan Trails base office map"
                src={contact.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <div className="contact-form-panel">
            <InquiryForm
              trek={null}
              treks={treks}
              showTrekSelect
              heading="Send us a trek enquiry"
            />
          </div>
        </div>
      </section>
    </main>
  )
}

function NotFoundPage() {
  return (
    <main className="notfound-page">
      <div className="container">
        <div className="state-card notfound-card">
          <MountainIcon className="notfound-icon" />
          <p className="eyebrow">404 · Trail Not Found</p>
          <h1>Looks like this ridge isn’t on our map.</h1>
          <p>The page you’re looking for may have moved or the URL has a typo.</p>
          <div className="state-actions">
            <Button variant="primary" size="md" to="/">Back to Home</Button>
            <Button variant="secondary" size="md" to="/treks">Browse All Treks</Button>
          </div>
        </div>
      </div>
    </main>
  )
}

function AdminLogin({ onLogin }) {
  const [form, setForm] = useState({ email: 'admin@himalayan.com', password: 'admin123' })
  const [error, setError] = useState('')
  async function submit(event) {
    event.preventDefault()
    setError('')
    try {
      const data = await api('/api/admin/auth/login', { method: 'POST', body: JSON.stringify(form) })
      localStorage.setItem('travel_token', data.token)
      localStorage.setItem('travel_user', JSON.stringify(data.user))
      onLogin(data.user)
    } catch (err) {
      setError(err.message)
    }
  }
  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <span className="brand-mark">HT</span>
        <p className="eyebrow">Secure admin access</p>
        <h1>Welcome back</h1>
        <label>Email address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        {error && <p className="form-status error-text">{error}</p>}
        <button className="button" type="submit">Sign in</button>
        <p className="demo-note">Demo: admin@himalayan.com / admin123</p>
      </form>
    </main>
  )
}

function Admin() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('travel_user')) } catch { return null }
  })
  const [tab, setTab] = useState('dashboard')
  const [dashboard, setDashboard] = useState(null)
  const [treks, setTreks] = useState([])
  const [batches, setBatches] = useState([])
  const [inquiries, setInquiries] = useState([])
  const [leadsMeta, setLeadsMeta] = useState({ leads: [], leadEmail: 'kunalsainisbr@gmail.com', smtpConfigured: false })
  const [settings, setSettings] = useState({})
  const [editing, setEditing] = useState(null)
  const [status, setStatus] = useState('')

  const logout = useCallback(() => {
    localStorage.removeItem('travel_token')
    localStorage.removeItem('travel_user')
    setUser(null)
  }, [])

  const load = useCallback(async () => {
    if (!localStorage.getItem('travel_token')) return
    try {
      if (tab === 'dashboard') setDashboard(await api('/api/admin/dashboard'))
      if (tab === 'treks') setTreks(await api('/api/admin/treks'))
      if (tab === 'batches') {
        const [batchData, trekData] = await Promise.all([api('/api/admin/batches'), api('/api/admin/treks')])
        setBatches(batchData)
        setTreks(trekData)
      }
      if (tab === 'inquiries') setInquiries(await api('/api/admin/inquiries'))
      if (tab === 'leads') setLeadsMeta(await api('/api/admin/leads'))
      if (tab === 'settings') setSettings(await api('/api/admin/settings'))
    } catch (err) {
      if (err.message.includes('Authentication')) logout()
    }
  }, [tab, logout])

  async function downloadLeadsSheet(format) {
    const token = localStorage.getItem('travel_token')
    const res = await fetch(`/api/admin/leads/export?format=${format}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!res.ok) return
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `himalayan-trails-leads.${format}`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  async function sendTestLeadEmail() {
    setStatus('Sending test email...')
    try {
      const res = await api('/api/admin/leads/test-email', { method: 'POST' })
      setStatus(
        res.sent
          ? `Test email sent to ${res.recipient}!`
          : `SMTP not active (${res.status}). Add your Gmail App Password to SMTP_PASS in .env to send live mail to ${res.recipient}.`
      )
    } catch (err) {
      setStatus(err.message)
    }
  }

  useEffect(() => {
    void Promise.resolve().then(load)
  }, [load])

  async function saveTrek(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    data.featured = data.featured === 'on'
    data.nights = Number(data.nights)
    data.days = Number(data.days)
    data.display_order = Number(data.display_order)
    try {
      if (editing?.id) await api(`/api/admin/treks/${editing.id}`, { method: 'PUT', body: JSON.stringify(data) })
      else await api('/api/admin/treks', { method: 'POST', body: JSON.stringify(data) })
      setStatus('Trek saved successfully.')
      setEditing(null)
      setTreks(await api('/api/admin/treks'))
    } catch (err) { setStatus(err.message) }
  }

  async function deleteTrek(trek) {
    if (!window.confirm(`Delete ${trek.name}?`)) return
    await api(`/api/admin/treks/${trek.id}`, { method: 'DELETE' })
    setTreks(await api('/api/admin/treks'))
  }

  async function updateInquiry(inquiry, statusValue) {
    const updated = await api(`/api/admin/inquiries/${inquiry.id}`, { method: 'PUT', body: JSON.stringify({ status: statusValue, internal_notes: inquiry.internal_notes || '' }) })
    setInquiries((current) => current.map((item) => item.id === updated.id ? { ...item, status: updated.status } : item))
  }

  async function saveSettings(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(data) })
    setStatus('Settings saved.')
  }

  if (!user) return <AdminLogin onLogin={setUser} />

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="brand admin-brand" href="/"><span className="brand-mark">HT</span><span>Himalayan Trails</span></a>
        <nav>
          {['dashboard', 'treks', 'batches', 'inquiries', 'leads', 'settings'].map((item) => <button className={tab === item ? 'active' : ''} key={item} onClick={() => setTab(item)}>{item === 'leads' ? 'Leads & Excel' : item[0].toUpperCase() + item.slice(1)}</button>)}
        </nav>
        <button className="logout-button" onClick={logout}>Sign out</button>
      </aside>
      <section className="admin-content">
        <header className="admin-header"><div><p>Admin workspace</p><h1>{tab[0].toUpperCase() + tab.slice(1)}</h1></div><button className="admin-profile">{user.name?.slice(0, 1)}</button></header>
        {tab === 'dashboard' && dashboard && (
          <>
            <div className="stat-grid">
              <div><span>Total treks</span><strong>{dashboard.totalTreks}</strong></div>
              <div><span>Published</span><strong>{dashboard.publishedTreks}</strong></div>
              <div><span>Drafts</span><strong>{dashboard.draftTreks}</strong></div>
              <div><span>Upcoming batches</span><strong>{dashboard.upcomingBatches}</strong></div>
              <div><span>Total inquiries</span><strong>{dashboard.totalInquiries}</strong></div>
              <div><span>New inquiries</span><strong>{dashboard.newInquiries}</strong></div>
            </div>
            <div className="admin-panel"><h2>Recent inquiries</h2>
              {dashboard.recentInquiries.length ? <table><thead><tr><th>ID</th><th>Customer</th><th>Trek</th><th>Status</th></tr></thead><tbody>{dashboard.recentInquiries.map((item) => <tr key={item.id}><td>{item.inquiry_no}</td><td>{item.name}<small>{item.phone}</small></td><td>{item.trek_name || 'General'}</td><td><span className="status-badge">{item.status}</span></td></tr>)}</tbody></table> : <div className="empty-state"><p>No inquiries yet.</p></div>}
            </div>
          </>
        )}
        {tab === 'treks' && (
          <>
            <div className="admin-toolbar"><p>{treks.length} trek{treks.length === 1 ? '' : 's'}</p><button className="button" onClick={() => setEditing({})}>+ Add trek</button></div>
            {editing && <form className="trek-editor" onSubmit={saveTrek}>
              <div className="editor-heading"><h2>{editing.id ? 'Edit trek' : 'New trek'}</h2><button type="button" onClick={() => setEditing(null)}>×</button></div>
              <div className="form-grid">
                <label>Trek name<input name="name" required defaultValue={editing.name || ''} /></label>
                <label>Slug<input name="slug" defaultValue={editing.slug || ''} /></label>
                <label>Destination<input name="destination" defaultValue={editing.destination || ''} /></label>
                <label>Starting point<input name="starting_point" defaultValue={editing.starting_point || ''} /></label>
                <label>Category<input name="category" defaultValue={editing.category || ''} /></label>
                <label>Difficulty<select name="difficulty" defaultValue={editing.difficulty || 'Easy'}><option>Easy</option><option>Easy to Moderate</option><option>Moderate</option><option>Challenging</option></select></label>
                <label>Nights<input name="nights" type="number" defaultValue={editing.nights ?? 5} /></label>
                <label>Days<input name="days" type="number" defaultValue={editing.days ?? 6} /></label>
                <label>Maximum altitude<input name="altitude" defaultValue={editing.altitude || ''} /></label>
                <label>Temperature<input name="temperature" defaultValue={editing.temperature || ''} /></label>
                <label>Best season<input name="best_season" defaultValue={editing.best_season || ''} /></label>
                <label>Price mode<select name="price_mode" defaultValue={editing.price_mode || 'on_request'}><option value="on_request">Price on request</option><option value="fixed">Fixed</option><option value="starting">Starting from</option></select></label>
                <label>Price<input name="price" type="number" defaultValue={editing.price || ''} /></label>
                <label>GST %<input name="gst_percent" type="number" defaultValue={editing.gst_percent ?? 5} /></label>
                <label>Cover image URL<input name="cover_image" defaultValue={editing.cover_image || ''} /></label>
                <label>Status<select name="status" defaultValue={editing.status || 'draft'}><option value="draft">Draft</option><option value="published">Published</option></select></label>
                <label>Display order<input name="display_order" type="number" defaultValue={editing.display_order ?? 0} /></label>
                <label className="check-label"><input type="checkbox" name="featured" defaultChecked={Boolean(editing.featured)} /> Featured trek</label>
              </div>
              <label>Short description<textarea name="short_description" rows="2" defaultValue={editing.short_description || ''} /></label>
              <label>Full description<textarea name="full_description" rows="4" defaultValue={editing.full_description || ''} /></label>
              {status && <p className="form-status">{status}</p>}
              <button className="button" type="submit">Save trek</button>
            </form>}
            <div className="admin-panel"><table><thead><tr><th>Trek</th><th>Status</th><th>Difficulty</th><th>Actions</th></tr></thead><tbody>{treks.map((trek) => <tr key={trek.id}><td><strong>{trek.name}</strong><small>{trek.destination}</small></td><td><span className={`status-badge ${trek.status}`}>{trek.status}</span></td><td>{trek.difficulty}</td><td><button className="table-action" onClick={() => setEditing(trek)}>Edit</button><button className="table-action danger" onClick={() => deleteTrek(trek)}>Delete</button></td></tr>)}</tbody></table></div>
          </>
        )}
        {tab === 'batches' && <BatchAdmin batches={batches} treks={treks} onReload={async () => setBatches(await api('/api/admin/batches'))} />}
        {tab === 'inquiries' && (
          <div className="admin-panel"><table><thead><tr><th>Inquiry</th><th>Customer</th><th>Trek</th><th>Travellers</th><th>Status</th></tr></thead><tbody>{inquiries.map((item) => <tr key={item.id}><td><strong>{item.inquiry_no}</strong><small>{item.created_at}</small></td><td>{item.name}<small>{item.phone}</small></td><td>{item.trek_name || 'General'}</td><td>{item.travelers}</td><td><select className="status-select" value={item.status} onChange={(e) => updateInquiry(item, e.target.value)}>{['New','Contacted','Follow-up','Interested','Booking Pending','Confirmed','Cancelled','Closed'].map((value) => <option key={value}>{value}</option>)}</select></td></tr>)}</tbody></table>{!inquiries.length && <div className="empty-state"><p>No inquiries yet.</p></div>}</div>
        )}
        {tab === 'leads' && (
          <div className="admin-panel">
            <div className="admin-toolbar" style={{ flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
              <div>
                <strong>Lead Email: {leadsMeta.leadEmail}</strong>
                <small style={{ display: 'block', color: 'var(--color-muted)' }}>
                  SMTP: {leadsMeta.smtpConfigured ? 'Configured & Live' : 'Set SMTP_PASS in .env to enable live Gmail sending'} · Excel file: data/leads.xlsx
                </small>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button className="button" type="button" onClick={() => downloadLeadsSheet('xlsx')}>Download Excel (.xlsx)</button>
                <button className="table-action" type="button" onClick={() => downloadLeadsSheet('csv')}>Download CSV</button>
                <button className="table-action" type="button" onClick={sendTestLeadEmail}>Send Test Email</button>
              </div>
            </div>
            {status && <p className="form-status" style={{ marginBottom: '14px' }}>{status}</p>}
            {leadsMeta.leads?.length ? (
              <table>
                <thead>
                  <tr><th>ID</th><th>Type / Action</th><th>Contact</th><th>Trek / Source</th><th>Email Alert</th></tr>
                </thead>
                <tbody>
                  {leadsMeta.leads.map((lead) => (
                    <tr key={lead.leadId + lead.createdAt}>
                      <td><strong>{lead.leadId}</strong><small>{new Date(lead.createdAt).toLocaleString('en-IN')}</small></td>
                      <td><span className="status-badge">{lead.type}</span><small>{lead.action || 'submit'}</small></td>
                      <td>{lead.name || lead.email || 'Visitor'}<small>{lead.phone || lead.email || lead.page}</small></td>
                      <td>{lead.trekName || 'General'}<small>{lead.source}</small></td>
                      <td><small>{lead.emailStatus}</small></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state"><p>No leads or clicks recorded yet.</p></div>
            )}
          </div>
        )}
        {tab === 'settings' && (
          <form className="admin-panel settings-form" onSubmit={saveSettings}>
            <h2>Website settings</h2>
            <div className="form-grid">
              {['site_name','phone','email','whatsapp','hero_title','hero_subtitle'].map((key) => <label key={key}>{key.replaceAll('_', ' ')}<input name={key} defaultValue={settings[key] || ''} /></label>)}
            </div>
            {status && <p className="form-status">{status}</p>}
            <button className="button" type="submit">Save settings</button>
          </form>
        )}
      </section>
    </main>
  )
}

function BatchAdmin({ batches, treks, onReload }) {
  const [editing, setEditing] = useState(null)
  const [status, setStatus] = useState('')

  async function save(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    data.trek_id = Number(data.trek_id)
    data.total_seats = Number(data.total_seats)
    data.booked_seats = Number(data.booked_seats)
    try {
      if (editing.id) await api(`/api/admin/batches/${editing.id}`, { method: 'PUT', body: JSON.stringify(data) })
      else await api('/api/admin/batches', { method: 'POST', body: JSON.stringify(data) })
      setEditing(null)
      setStatus('Batch saved.')
      await onReload()
    } catch (err) { setStatus(err.message) }
  }

  async function remove(batch) {
    if (!window.confirm('Delete this batch?')) return
    await api(`/api/admin/batches/${batch.id}`, { method: 'DELETE' })
    await onReload()
  }

  return (
    <>
      <div className="admin-toolbar"><p>{batches.length} batches</p><button className="button" onClick={() => setEditing({})}>+ Add batch</button></div>
      {editing && <form className="trek-editor" onSubmit={save}>
        <div className="editor-heading"><h2>{editing.id ? 'Edit batch' : 'New batch'}</h2><button type="button" onClick={() => setEditing(null)}>×</button></div>
        <div className="form-grid">
          <label>Trek<select name="trek_id" defaultValue={editing.trek_id || ''} required><option value="">Select trek</option>{treks.map((trek) => <option key={trek.id} value={trek.id}>{trek.name}</option>)}</select></label>
          <label>Departure date<input name="departure_date" type="date" required defaultValue={editing.departure_date || ''} /></label>
          <label>Return date<input name="return_date" type="date" defaultValue={editing.return_date || ''} /></label>
          <label>Total seats<input name="total_seats" type="number" min="1" defaultValue={editing.total_seats ?? 12} /></label>
          <label>Booked seats<input name="booked_seats" type="number" min="0" defaultValue={editing.booked_seats ?? 0} /></label>
          <label>Status<select name="status" defaultValue={editing.status || 'Open'}>{['Upcoming','Open','Filling Fast','Full','Cancelled','Completed'].map((item) => <option key={item}>{item}</option>)}</select></label>
        </div>
        <label>Notes<textarea name="notes" defaultValue={editing.notes || ''} /></label>
        {status && <p className="form-status">{status}</p>}
        <button className="button" type="submit">Save batch</button>
      </form>}
      <div className="admin-panel"><table><thead><tr><th>Trek</th><th>Departure</th><th>Seats</th><th>Status</th><th>Actions</th></tr></thead><tbody>{batches.map((batch) => <tr key={batch.id}><td>{batch.trek_name}</td><td>{batch.departure_date}</td><td>{batch.booked_seats} / {batch.total_seats}</td><td><span className="status-badge">{batch.status}</span></td><td><button className="table-action" onClick={() => setEditing(batch)}>Edit</button><button className="table-action danger" onClick={() => remove(batch)}>Delete</button></td></tr>)}</tbody></table></div>
    </>
  )
}

function useDocumentMeta(pathname) {
  useEffect(() => {
    const metaByPath = {
      '/': {
        title: 'Himalayan Trails | Guided Himalayan Treks in India',
        description: 'Small-group, safety-first Himalayan treks across Uttarakhand & Himachal Pradesh led by certified local guides.',
      },
      '/treks': {
        title: 'All Himalayan Treks | Filter by Difficulty, Duration & Price | Himalayan Trails',
        description: 'Explore Kuari Pass, Kedarkantha, Valley of Flowers, Hampta Pass, Roopkund, and more curated Himalayan treks.',
      },
      '/why-us': {
        title: 'Why Choose Himalayan Trails | Certified Guides & Alpine Safety',
        description: 'Discover our 1:6 staff ratio, NIM-certified leaders, daily oximeter checks, and Leave-No-Trace mountain ethic.',
      },
      '/faqs': {
        title: 'Himalayan Trekking FAQs | Fitness, Packing, Permits & Refunds | Himalayan Trails',
        description: 'Answers to all questions about minimum age, fitness, AMS safety, permits, packing lists, and cancellation policies.',
      },
      '/contact': {
        title: 'Contact & Trek Enquiries | Himalayan Trails',
        description: 'Reach our Rishikesh & Dehradun trek desk by phone, email, WhatsApp, or quick enquiry form.',
      },
    }

    const meta = metaByPath[pathname]
    if (meta) {
      document.title = meta.title
      const descTag = document.querySelector('meta[name="description"]')
      if (descTag) descTag.setAttribute('content', meta.description)
      const ogTitle = document.querySelector('meta[property="og:title"]')
      if (ogTitle) ogTitle.setAttribute('content', meta.title)
    }
  }, [pathname])
}

export default function App() {
  const { pathname, search: routeSearch, hash } = useLocation()
  const [treks, setTreks] = useState(seededTreks)
  const [settings, setSettings] = useState({})
  const [faqs, setFaqs] = useState(faqsData)

  useDocumentMeta(pathname)

  useEffect(() => {
    Promise.allSettled([api('/api/treks'), api('/api/settings'), api('/api/faqs')]).then(
      ([trekRes, settingRes, faqRes]) => {
        if (trekRes.status === 'fulfilled' && Array.isArray(trekRes.value) && trekRes.value.length > 0) {
          setTreks(enrichTreks(trekRes.value))
        }
        if (settingRes.status === 'fulfilled' && settingRes.value) {
          setSettings(settingRes.value)
        }
        if (faqRes.status === 'fulfilled' && Array.isArray(faqRes.value) && faqRes.value.length > 2) {
          setFaqs(faqRes.value)
        }
      }
    )
  }, [])

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1)
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname, routeSearch, hash])

  const activeTrekSlug = pathname.startsWith('/treks/') ? pathname.replace('/treks/', '').replace(/\/$/, '') : ''
  const activeTrekName = activeTrekSlug
    ? treks.find((t) => t.slug === activeTrekSlug)?.name
    : ''

  return (
    <TravelProvider>
      <Routes>
        <Route path="/admin" element={<Admin />} />
        <Route
          path="*"
          element={
            <>
              <Header key={`${pathname}${routeSearch}`} settings={settings} />
              <Routes>
                <Route path="/" element={<HomePage treks={treks} settings={settings} faqs={faqs} />} />
                <Route path="/treks" element={<TrekListPage initialTreks={treks} />} />
                <Route path="/treks/:slug" element={<TrekDetailPage treks={treks} />} />
                <Route path="/why-us" element={<WhyUsPage />} />
                <Route path="/faqs" element={<FaqsPage faqs={faqs} />} />
                <Route path="/contact" element={<ContactPage settings={settings} treks={treks} />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
              <Footer settings={settings} treks={treks} />
              <FloatingActions trekName={activeTrekName} />
              <SavedTripsDrawer treks={treks} />
            </>
          }
        />
      </Routes>
    </TravelProvider>
  )
}
