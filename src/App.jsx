import { useCallback, useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom'
import Header, { WhatsAppIcon } from './components/Header.jsx'
import rishikeshRiver from './assets/trek-gallery/rishikesh-river.webp'
import mountainVillage from './assets/trek-gallery/mountain-village.webp'
import himalayanValley from './assets/trek-gallery/himalayan-valley.webp'
import snowyPeaks from './assets/trek-gallery/snowy-peaks.webp'
import './App.css'
import './theme.css'

// Legacy story data remains below for content compatibility; aliases avoid
// loading the unused gallery assets into the initial bundle.
const rishikeshTown = rishikeshRiver
const himalayanRiver = rishikeshRiver
const rishikeshStatue = rishikeshRiver

const fallbackImage = snowyPeaks
const _photoStory = [
  { src: rishikeshRiver, alt: 'The Ganga flowing below the Himalayan foothills', title: 'The river sets the pace.', place: 'Rishikesh · The beginning' },
  { src: rishikeshTown, alt: 'Riverside temples and hills in Rishikesh', title: 'A valley full of stories.', place: 'Rishikesh · By the water' },
  { src: mountainVillage, alt: 'A mountain settlement surrounded by high peaks', title: 'Life at the mountain’s edge.', place: 'Uttarakhand · Along the route' },
  { src: himalayanValley, alt: 'Green Himalayan ridges and a broad valley', title: 'Room to breathe again.', place: 'Garhwal · The long way up' },
  { src: snowyPeaks, alt: 'Snow-covered Himalayan peaks in afternoon light', title: 'Where the world opens up.', place: 'High Himalaya · Above the tree line' },
  { src: himalayanRiver, alt: 'A turquoise river winding through a Himalayan gorge', title: 'Follow the water home.', place: 'Uttarakhand · The way back' },
  { src: rishikeshStatue, alt: 'A riverside statue in Rishikesh', title: 'Carry the quiet with you.', place: 'Rishikesh · Until next time' },
]

// One high-priority hero image keeps the visual impact without seven layered,
// scroll-animated images competing for GPU memory on every page visit.
const heroPhotos = [
  { src: rishikeshRiver, alt: 'The Ganga flowing below the Himalayan foothills', title: 'The river sets the pace.', place: 'Rishikesh · The beginning' },
]

const kuariItinerary = [
  { day: '01', title: 'Rishikesh to Joshimath', route: 'The road to the mountains', altitude: '6,150 ft', travel: 'Drive · 260 km / approx. 9 hrs', stay: 'Guest house · double, triple or quad sharing', meals: 'Dinner' },
  { day: '02', title: 'Dhak to Gulling campsite', route: 'Drive to Dhak, then walk into the wild', altitude: '9,600 ft', travel: 'Drive · 12 km / 30 min  ·  Trek · 3 km / approx. 4 hrs', stay: 'Alpine tents · double or triple sharing', meals: 'Breakfast, lunch, evening snacks & dinner' },
  { day: '03', title: 'Gulling to Khullara', route: 'A slow climb through oak and meadow', altitude: '9,600 ft → 11,070 ft', travel: 'Trek · 6 km / approx. 5 hrs', stay: 'Alpine tents · double or triple sharing', meals: 'Breakfast, lunch, evening snacks & dinner' },
  { day: '04', title: 'Kuari Pass summit', route: 'Khullara to Kuari Pass and back', altitude: '11,070 ft → 12,516 ft → 11,070 ft', travel: 'Trek · 8 km / approx. 7 hrs', stay: 'Alpine tents · double or triple sharing', meals: 'Breakfast, lunch, evening snacks & dinner' },
  { day: '05', title: 'Khullara to Joshimath', route: 'Down to Dhak, then back to base', altitude: '11,070 ft → 6,150 ft', travel: 'Trek · 8 km / approx. 7 hrs  ·  Drive · 12 km / 30 min', stay: 'Guest house · double or triple sharing', meals: 'Breakfast, lunch, evening snacks & dinner' },
  { day: '06', title: 'Joshimath to Rishikesh', route: 'Carry the mountains home', altitude: 'Return journey', travel: 'Drive · 260 km / approx. 9 hrs', stay: 'Trip concludes in Rishikesh', meals: 'Breakfast' },
]

const kuariInclusions = [
  'All stays from Joshimath to Joshimath on a sharing basis.',
  'Guest-house stays on days 1 and 5; Alpine Dome tents on days 2, 3 and 4.',
  'Vegetarian meals from day 1 dinner through day 6 breakfast.',
  'Certified trek leader, skilled local staff, cooks and helpers.',
  'Camping, kitchen and dining tents, plus common trek equipment.',
  'Sleeping bags, mats, microspikes, gaiters as needed, first aid and portable oxygen.',
  'Forest permits, camping fee, trail management fee and transport from Rishikesh.',
]

const kuariExclusions = [
  '5% GST and personal expenses.',
  'Personal trekking gear such as gumboots and trekking poles.',
  'Personal or travel insurance.',
  'Packaged water, bottled or canned beverages, snacks and nutrition bars.',
  'Camera, drone, and costs caused by personal choice, medical emergency or changed government guidelines.',
]

async function api(path, options = {}) {
  const token = localStorage.getItem('travel_token')
  const headers = { ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json'
  const response = await fetch(path, { ...options, headers })
  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Request failed')
  return data
}

function Footer({ settings }) {
  return (
    <footer className="footer" id="contact">
      <div>
        <div className="brand footer-brand"><span className="brand-mark">HT</span><span>{settings.site_name}</span></div>
        <p>Thoughtful Himalayan journeys, led by local experts.</p>
      </div>
      <div><h4>Explore</h4><Link to="/treks">All treks</Link><a href="#why-us">Why choose us</a></div>
      <div><h4>Contact</h4><a href={`mailto:${settings.email}`}>{settings.email}</a><a href={`tel:${settings.phone}`}>{settings.phone}</a></div>
      <div className="footer-bottom">© 2026 Himalayan Trails</div>
    </footer>
  )
}

function StatusBadge({ trek }) {
  const batch = trek.batches?.find((item) => item.status !== 'Cancelled')
  if (!batch) return <span className="status-badge">Plan your trek</span>
  return <span className="status-badge">{batch.status}</span>
}

function TrekCard({ trek }) {
  return (
    <article className="trek-card">
      <Link className="trek-image-wrap" to={`/treks/${trek.slug}`}>
        <img src={trek.cover_image || fallbackImage} alt={trek.name} loading="lazy" decoding="async" />
        {trek.featured && <span className="featured-badge">Featured</span>}
        <StatusBadge trek={trek} />
      </Link>
      <div className="trek-card-body">
        <p className="eyebrow">{trek.destination}</p>
        <h3><Link to={`/treks/${trek.slug}`}>{trek.name}</Link></h3>
        <p className="trek-description">{trek.short_description}</p>
        <div className="facts-row">
          <span>{trek.days} Days</span><span>{trek.difficulty}</span><span>{trek.altitude}</span>
        </div>
        <div className="card-footer">
          <strong>{trek.price_mode === 'on_request' ? 'Price on request' : `₹${trek.price?.toLocaleString('en-IN')}`}</strong>
          <Link className="text-link" to={`/treks/${trek.slug}`}>View trek →</Link>
        </div>
      </div>
    </article>
  )
}

function KuariPassHomeFeature() {
  return (
    <section className="kuari-feature" id="kuari-pass">
      <div className="kuari-intro">
        <div className="kuari-intro-image"><img src={himalayanValley} alt="Himalayan valley on the Kuari Pass route" loading="lazy" decoding="async" /></div>
        <div className="kuari-intro-copy">
          <p className="eyebrow">The signature journey · Uttarakhand</p>
          <h2>Kuari Pass<br /><em>5 nights, 6 days.</em></h2>
          <p>A classic Himalayan walk from Rishikesh to the summit ridge—made for first-time high-altitude trekkers who want a real mountain story.</p>
          <div className="kuari-facts">
            <span><b>Difficulty</b>Easy to moderate</span><span><b>Highest point</b>12,516 ft</span><span><b>Temperature</b>+5°C to −5°C</span><span><b>Pickup & drop</b>Rishikesh</span>
          </div>
          <a className="kuari-inline-link" href="#kuari-itinerary">See the day-by-day route <span aria-hidden="true">↓</span></a>
        </div>
      </div>

      <div className="kuari-itinerary" id="kuari-itinerary">
        <div className="kuari-section-heading"><p className="eyebrow">The itinerary</p><h2>Six days. One unforgettable ridge.</h2><p>Each day is paced to let you acclimatise, explore and enjoy the trail.</p></div>
        <div className="kuari-days">{kuariItinerary.map((item) => <article className="kuari-day" key={item.day}><span className="kuari-day-number">{item.day}</span><div><p className="kuari-route">{item.route}</p><h3>{item.title}</h3><dl><div><dt>Altitude</dt><dd>{item.altitude}</dd></div><div><dt>On the move</dt><dd>{item.travel}</dd></div><div><dt>Stay</dt><dd>{item.stay}</dd></div><div><dt>Meals</dt><dd>{item.meals}</dd></div></dl></div></article>)}</div>
      </div>

      <div className="kuari-details">
        <div className="kuari-season-card"><p className="eyebrow">When to go</p><h2>Snowy, silent,<br />spectacular.</h2><p>Possible year-round. For a snow-covered Kuari Pass, plan between November and April.</p><span>Best for snow: Nov — Apr</span></div>
        <div className="kuari-list-card"><p className="eyebrow">Included</p><h3>Everything for the trail.</h3><ul>{kuariInclusions.map((item) => <li key={item}><span>+</span>{item}</li>)}</ul></div>
        <div className="kuari-list-card kuari-exclusions"><p className="eyebrow">Not included</p><h3>Plan these separately.</h3><ul>{kuariExclusions.map((item) => <li key={item}><span>—</span>{item}</li>)}</ul></div>
      </div>

      <div className="kuari-cta"><div><p className="eyebrow">Ready when you are</p><h2>Make Kuari Pass<br /><em>your next story.</em></h2></div><Link className="button" to="/contact">Ask about Kuari Pass <span aria-hidden="true">↗</span></Link></div>
    </section>
  )
}

function WhyUsPage() {
  const principles = [
    ['01', 'Local by nature', 'Our leaders and mountain staff know these trails, seasons and communities from lived experience.'],
    ['02', 'Small groups, real care', 'Smaller groups leave more room for a thoughtful pace, personal guidance and genuine connection.'],
    ['03', 'Safety without shortcuts', 'Acclimatisation-first itineraries, qualified trek leaders and essential safety equipment travel with every group.'],
    ['04', 'Mountains, respected', 'We follow leave-no-trace practices and choose local partners wherever possible.'],
  ]

  return <main className="why-page">
    <section className="why-page-hero">
      <img src={snowyPeaks} alt="Snow-covered Himalayan mountains" fetchPriority="high" />
      <div className="why-page-hero-shade"></div>
      <div className="why-page-hero-copy"><p className="eyebrow">Why Himalayan Trails</p><h1>Go farther.<br /><em>Feel more.</em></h1><p>We make room for the mountains to do what they do best: change your perspective.</p></div>
    </section>
    <section className="why-page-intro">
      <p className="section-index">OUR WAY OF TRAVELLING</p><div><h2>The route matters.<br /><em>So does the way you travel it.</em></h2><p>Himalayan Trails is built around journeys that feel personal, prepared and respectful. From your first question to the final walk back to base, our team keeps the details considered and the experience beautifully uncomplicated.</p></div>
    </section>
    <section className="why-principles">
      <div className="why-principles-image"><img src={mountainVillage} alt="Mountain village beneath Himalayan peaks" loading="lazy" /></div>
      <div className="why-principles-list">{principles.map(([number, title, text]) => <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div>
    </section>
    <section className="why-promise"><div><p className="eyebrow">The mountain promise</p><h2>Prepared for the trail.<br /><em>Present for the moment.</em></h2></div><div className="why-promise-points"><p><b>Local expertise</b>Experienced mountain teams on every departure.</p><p><b>Essential safety</b>First aid, oxygen and trek-specific equipment where needed.</p><p><b>Honest guidance</b>Clear difficulty, weather and packing advice before you commit.</p></div></section>
    <section className="why-page-cta"><p className="eyebrow">Find your next trail</p><h2>The Himalaya is waiting.</h2><Link className="button" to="/treks">Explore all treks <span aria-hidden="true">↗</span></Link></section>
  </main>
}

function Home({ treks, settings, faqs }) {
  const featuredTrek = treks.find((trek) => trek.featured) || treks[0]
  return (
    <>
      <section className="home-hero-track">
        <div className="hero home-hero">
          <div className="home-photo-stack">
            {heroPhotos.map((photo, index) => <figure className={`home-photo-frame home-photo-frame-${index + 1}`} key={photo.src}>
              <img src={photo.src} alt={photo.alt} loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'low'} decoding="async" />
              <figcaption><span>{String(index + 1).padStart(2, '0')} / 07 · {photo.place}</span><strong>{photo.title}</strong></figcaption>
            </figure>)}
          </div>
          <div className="hero-overlay"></div>
          <div className="home-terrain" aria-hidden="true">
            <span className="home-terrain-ridge home-ridge-back"></span>
            <span className="home-terrain-ridge home-ridge-front"></span>
          </div>
          <div className="home-hero-top"><span>HIMALAYAN TRAILS / EST. FOR THE JOURNEY</span><span>29° 55' N — 79° 49' E</span></div>
          <div className="hero-content">
            <p className="hero-kicker"><span></span> Curated Himalayan journeys</p>
            <h1>{settings.hero_title || 'Walk beyond the ordinary'}</h1>
            <p>{settings.hero_subtitle}</p>
            <div className="hero-search">
              <Link className="button" to="/treks">Explore all treks <span aria-hidden="true">↗</span></Link>
              <a className="button button-ghost" href="#featured">Discover the journey <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          {featuredTrek && <Link className="home-feature-card" to={`/treks/${featuredTrek.slug}`}>
            <span className="home-feature-label">THE FEATURED ROUTE</span>
            <strong>{featuredTrek.name}</strong>
            <span>{featuredTrek.nights ?? '—'} nights / {featuredTrek.days ?? '—'} days <i>·</i> {featuredTrek.difficulty || 'Himalayan trek'}</span>
            <b aria-hidden="true">↗</b>
          </Link>}
          <a className="home-scroll-cue" href="#home-values"><span>Scroll to change the view</span><i></i></a>
          <div className="home-hero-progress" aria-hidden="true"><span></span></div>
        </div>
      </section>
      <section className="trust-strip" id="home-values">
        <div><strong>Local expertise</strong><span>Guides who know every trail</span></div>
        <div><strong>Small groups</strong><span>Personal attention on every route</span></div>
        <div><strong>Safety first</strong><span>Prepared for the unexpected</span></div>
        <div><strong>Responsible travel</strong><span>Care for mountain communities</span></div>
      </section>
      <section className="section" id="featured">
        <div className="section-heading">
          <div><p className="eyebrow">Find your next adventure</p><h2>Featured treks</h2></div>
          <Link className="text-link" to="/treks">View all treks →</Link>
        </div>
        {treks.length ? <div className="trek-grid">{treks.slice(0, 3).map((trek) => <TrekCard key={trek.id} trek={trek} />)}</div> : <EmptyState text="No published treks yet." />}
      </section>
      <KuariPassHomeFeature />
      <section className="why-section" id="why-us">
        <div className="why-image">
          <img src={mountainVillage} alt="A mountain settlement surrounded by high peaks" loading="lazy" decoding="async" />
        </div>
        <div className="why-content">
          <p className="eyebrow">The Himalayan Trails difference</p>
          <h2>More than a trek. A journey worth remembering.</h2>
          <div className="why-list">
            <div><span>01</span><div><h3>Expert local teams</h3><p>Certified leaders and experienced mountain staff.</p></div></div>
            <div><span>02</span><div><h3>Carefully designed routes</h3><p>Balanced itineraries with time to acclimatise and explore.</p></div></div>
            <div><span>03</span><div><h3>Responsible camping</h3><p>Leave-no-trace practices that respect mountains and communities.</p></div></div>
          </div>
        </div>
      </section>
      <section className="section faq-section" id="faqs">
        <div className="section-heading"><div><p className="eyebrow">Good to know</p><h2>Frequently asked questions</h2></div></div>
        <div className="faq-grid">{faqs.map((faq) => <details key={faq.id}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div>
      </section>
    </>
  )
}

function EmptyState({ text }) {
  return <div className="empty-state"><p>{text}</p></div>
}

function TrekList() {
  const [searchParams] = useSearchParams()
  const initialDifficulty = searchParams.get('difficulty') || ''
  const [treks, setTreks] = useState([])
  const [search, setSearch] = useState('')
  const [destination, setDestination] = useState('')
  const [difficulty, setDifficulty] = useState(initialDifficulty)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load(difficultyFilter = difficulty) {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (destination) params.set('destination', destination)
      if (difficultyFilter) params.set('difficulty', difficultyFilter)
      setTreks(await api(`/api/treks?${params}`))
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => {
    let isCurrent = true

    async function loadInitialTreks() {
      try {
        const params = new URLSearchParams()
        if (initialDifficulty) params.set('difficulty', initialDifficulty)
        const data = await api(`/api/treks?${params}`)
        if (isCurrent) setTreks(data)
      } catch (err) {
        if (isCurrent) setError(err.message)
      } finally {
        if (isCurrent) setLoading(false)
      }
    }

    loadInitialTreks()
    return () => { isCurrent = false }
  }, [initialDifficulty])

  const destinations = [...new Set(treks.map((trek) => trek.destination).filter(Boolean))]
  return (
    <main className="catalog">
      <section className="catalog-hero" style={{ '--catalog-image': `url("${snowyPeaks}")` }}><p className="eyebrow">Explore the Himalaya</p><h1>Find your trek</h1></section>
      <div className="filters">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search treks, destinations..." />
        <select value={destination} onChange={(event) => setDestination(event.target.value)}><option value="">All destinations</option>{destinations.map((item) => <option key={item}>{item}</option>)}</select>
        <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="">All difficulty</option><option>Easy</option><option>Easy to Moderate</option><option>Moderate</option><option>Challenging</option></select>
        <button className="button" onClick={() => load()}>Search</button>
      </div>
      {loading ? <div className="loading">Loading treks...</div> : error ? <div className="error-state">{error} <button onClick={() => load()}>Retry</button></div> : treks.length ? <div className="trek-grid catalog-grid">{treks.map((trek) => <TrekCard key={trek.id} trek={trek} />)}</div> : <EmptyState text="No treks match your filters." />}
    </main>
  )
}

function InquiryForm({ trek, settings, heading = 'Plan this trek' }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', travelers: 1, pickup: trek?.starting_point || '', batchId: '', message: '' })
  const [status, setStatus] = useState('')
  async function submit(event) {
    event.preventDefault()
    setStatus('Sending...')
    try {
      await api('/api/inquiries', { method: 'POST', body: JSON.stringify({ ...form, trekId: trek?.id }) })
      setStatus('Thank you! Our trek team will contact you shortly.')
      setForm({ name: '', phone: '', email: '', travelers: 1, pickup: trek?.starting_point || '', batchId: '', message: '' })
    } catch (err) { setStatus(err.message) }
  }
  return (
    <form className="inquiry-form" onSubmit={submit}>
      <h3>{heading}</h3>
      <p>Tell us a little about your trip.</p>
      <div className="form-grid">
        <label>Full name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Phone number<input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
        <label>Email address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Travellers<input type="number" min="1" value={form.travelers} onChange={(e) => setForm({ ...form, travelers: e.target.value })} /></label>
        {trek?.batches?.length > 0 && <label>Preferred departure<select value={form.batchId} onChange={(e) => setForm({ ...form, batchId: e.target.value })}><option value="">Choose a date</option>{trek.batches.map((batch) => <option key={batch.id} value={batch.id}>{batch.departure_date}</option>)}</select></label>}
        <label>Pickup location<input value={form.pickup} onChange={(e) => setForm({ ...form, pickup: e.target.value })} /></label>
      </div>
      <label>Message<textarea rows="3" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
      <button className="button" type="submit">Send inquiry</button>
      {status && <p className="form-status">{status}</p>}
      {settings.whatsapp && <a className="whatsapp-link" href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a>}
    </form>
  )
}

function ContactPage({ settings }) {
  const phone = settings.phone ? String(settings.phone).replace(/[^\d+]/g, '') : ''
  const whatsapp = settings.whatsapp ? String(settings.whatsapp).replace(/\D/g, '') : ''
  const whatsappUrl = whatsapp ? `https://wa.me/${whatsapp}` : ''

  return (
    <main className="contact-page">
      <section className="contact-intro">
        <div className="contact-intro-copy">
          <p className="eyebrow">A real person, a better journey</p>
          <h1>Let’s talk about your next adventure.</h1>
          <p>Questions about a route, the right season, or what to pack? Our local team is happy to help you plan.</p>
        </div>
        <div className="contact-direct-card">
          <span className="contact-direct-kicker">QUICK CONTACT</span>
          <h2>Prefer a quick conversation?</h2>
          {whatsappUrl && (
            <a className="contact-whatsapp-button" href={whatsappUrl} target="_blank" rel="noreferrer">
              <WhatsAppIcon />
              <span>Chat with us on WhatsApp</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
          <div className="contact-detail-list">
            {phone && <a href={`tel:${phone}`}><span>Call our team</span><strong>{settings.phone}</strong></a>}
            {settings.email && <a href={`mailto:${settings.email}`}><span>Email us</span><strong>{settings.email}</strong></a>}
          </div>
        </div>
      </section>
      <section className="contact-form-section">
        <div className="contact-form-copy">
          <p className="eyebrow">Send us a note</p>
          <h2>We’ll help you find your way.</h2>
          <p>Share a few details and our trek team will get back to you.</p>
        </div>
        <div className="contact-form-card">
          <InquiryForm trek={null} settings={settings} heading="Send us an inquiry" />
        </div>
      </section>
    </main>
  )
}

function TrekDetail({ settings }) {
  const { slug } = useParams()
  const [trek, setTrek] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    api(`/api/treks/${slug}`).then(setTrek).catch((err) => setError(err.message)).finally(() => setLoading(false))
  }, [slug])
  if (loading) return <div className="loading detail-loading">Loading trek...</div>
  if (error) return <div className="error-state">{error}</div>
  return (
    <main className="trek-story">
      <section className="trek-hero-track">
        <div className="trek-hero-sticky" style={{ '--trek-image': `url("${trek.cover_image || fallbackImage}")` }}>
          <div className="trek-hero-photo"></div>
          <div className="trek-photo-stack" aria-hidden="true">
            {heroPhotos.map((photo, index) => <figure className={`trek-photo-frame trek-photo-frame-${index + 1}`} key={photo.src}>
              <img src={photo.src} alt="" loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'low'} decoding="async" />
              <figcaption><span>{String(index + 1).padStart(2, '0')} / 07 · {photo.place}</span><strong>{photo.title}</strong></figcaption>
            </figure>)}
          </div>
          <div className="trek-hero-shade"></div>
          <div className="trek-hero-top">
            <Link className="back-link" to="/treks">← All journeys</Link>
            <span className="hero-location">{trek.destination}{trek.category ? ` / ${trek.category}` : ''}</span>
          </div>
          <div className="trek-hero-copy">
            <p className="hero-overline"><span></span> A Himalayan field note</p>
            <h1>{trek.name}</h1>
            <p className="trek-hero-description">{trek.short_description}</p>
            <div className="trek-hero-meta">
              <span>{trek.nights ?? '—'} nights <i>/</i> {trek.days ?? '—'} days</span>
              <span>{trek.difficulty || 'Difficulty on request'}</span>
              <span>{trek.altitude || 'Altitude varies'}</span>
            </div>
            <a className="hero-book-link" href="#inquiry">
              <span>Enquire about this trek</span>
              <span className="hero-book-price">
                {trek.price_mode === 'on_request' || !trek.price
                  ? 'Price on request'
                  : `₹${Number(trek.price).toLocaleString('en-IN')}`}
              </span>
              <span className="hero-book-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
          <a className="scroll-cue" href="#trek-overview"><span>Scroll to explore</span><i></i></a>
          <div className="hero-progress" aria-hidden="true"><span></span></div>
        </div>
      </section>
      <a className="story-floating-cta" href="#inquiry"><span>Plan your journey</span><i aria-hidden="true">↗</i></a>

      <section className="trek-facts-bento" id="trek-overview">
        <div className="fact-intro"><span className="section-index">01 / THE JOURNEY</span><p>Made for the ones who find their way by looking up.</p></div>
        <div className="fact-tile"><span>Duration</span><strong>{trek.nights ?? '—'}N <i>/</i> {trek.days ?? '—'}D</strong></div>
        <div className="fact-tile"><span>Highest point</span><strong>{trek.altitude || '—'}</strong></div>
        <div className="fact-tile"><span>Trail character</span><strong>{trek.difficulty || '—'}</strong></div>
        <div className="fact-tile"><span>Best window</span><strong>{trek.best_season || 'Seasonal'}</strong></div>
        <div className="fact-tile fact-start"><span>Meet at</span><strong>{trek.starting_point || 'Details on request'}</strong></div>
      </section>

      <section className="editorial-overview">
        <div className="editorial-heading">
          <span className="section-index">02 / THE FEELING</span>
          <p>A little farther from the familiar.<br />A little closer to yourself.</p>
        </div>
        <div className="editorial-copy">
          <p className="editorial-kicker">{trek.destination || 'The Himalaya'}{trek.category ? ` · ${trek.category}` : ''}</p>
          <h2>{trek.name}<br /><em>in your own words.</em></h2>
          <p className="editorial-description">{trek.full_description || trek.short_description}</p>
          <a href="#itinerary" className="editorial-link">Follow the route <span>↓</span></a>
        </div>
      </section>

      <section className="trek-gallery" aria-label={`${trek.name} gallery`}>
        <figure className="gallery-frame gallery-main">
          <img src={trek.cover_image || fallbackImage} alt={`${trek.name} mountain landscape`} loading="lazy" decoding="async" />
          <figcaption><span>THE LANDSCAPE</span><strong>{trek.destination || 'Himalayan range'}</strong></figcaption>
        </figure>
        <figure className="gallery-frame gallery-detail">
          <img src={trek.itinerary?.find((day) => day.image)?.image || trek.cover_image || fallbackImage} alt={`${trek.name} trail view`} loading="lazy" decoding="async" />
          <figcaption><span>ON THE TRAIL</span><strong>{trek.itinerary?.find((day) => day.image)?.title || 'A different kind of stillness'}</strong></figcaption>
        </figure>
        <div className="gallery-note"><span className="gallery-note-mark">“</span><p>Take only memories.<br />Leave room for wonder.</p><span className="section-index">THE MOUNTAIN PROMISE</span></div>
      </section>

      <section className="itinerary-editorial" id="itinerary">
        <div className="itinerary-heading">
          <span className="section-index">03 / THE WAY THERE</span>
          <h2>One day at<br /><em>a time.</em></h2>
          <p>Every trail has its own rhythm. Here’s how this one unfolds.</p>
        </div>
        <div className="timeline editorial-timeline">
          {trek.itinerary?.map((day) => <details className="timeline-day" key={day.id} open={day.day_number === 1}>
            <summary><span className="day-number">{String(day.day_number).padStart(2, '0')}</span><div><small>{day.route || `DAY ${day.day_number}`}</small><strong>{day.title}</strong></div><span className="timeline-toggle" aria-hidden="true">+</span></summary>
            <div className="day-details"><p>{day.description}</p><div>{day.altitude && <span><b>Altitude</b>{day.altitude}</span>}{day.trek_distance && <span><b>Trek</b>{day.trek_distance}{day.trek_duration ? ` · ${day.trek_duration}` : ''}</span>}{day.drive_distance && <span><b>Drive</b>{day.drive_distance}{day.drive_duration ? ` · ${day.drive_duration}` : ''}</span>}{day.meals && <span><b>Meals</b>{day.meals}</span>}{day.accommodation && <span><b>Stay</b>{day.accommodation}</span>}</div></div>
          </details>)}  
        </div>
      </section>

      <section className="inclusions-editorial">
        <div className="inclusions-heading"><span className="section-index">04 / THE DETAILS</span><h2>Thoughtfully<br /><em>taken care of.</em></h2></div>
        <div className="inclusions-bento">
          <div className="inclusion-card inclusion-positive"><span className="bento-label">WITH YOU</span><h3>Included</h3><ul>{trek.inclusions?.map((item, i) => <li key={i}><span>+</span>{item}</li>)}</ul></div>
          <div className="inclusion-card inclusion-negative"><span className="bento-label">YOURS TO BRING</span><h3>Not included</h3><ul>{trek.exclusions?.map((item, i) => <li key={i}><span>—</span>{item}</li>)}</ul></div>
          <div className="policy-card"><span className="bento-label">BEFORE YOU GO</span><h3>A few important notes</h3>{trek.policies?.map((item, i) => <p className="policy" key={i}>{item}</p>)}</div>
        </div>
      </section>

      <section className="booking-editorial" id="inquiry">
        <div className="booking-intro">
          <span className="section-index">05 / YOUR NEXT CHAPTER</span>
          <p className="booking-overline">The mountains are calling.</p>
          <h2>Let’s make<br /><em>it yours.</em></h2>
          <p>Share a few details and our trek team will help you find the right way forward.</p>
          <div className="booking-reminder"><span>01</span><p>No commitment.<br />Just a conversation.</p></div>
        </div>
        <div className="booking-form-wrap"><InquiryForm trek={trek} settings={settings} /></div>
      </section>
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
      if (tab === 'settings') setSettings(await api('/api/admin/settings'))
    } catch (err) {
      if (err.message.includes('Authentication')) logout()
    }
  }, [tab, logout])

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
        <Link className="brand admin-brand" to="/"><span className="brand-mark">HT</span><span>Himalayan Trails</span></Link>
        <nav>
          {['dashboard', 'treks', 'batches', 'inquiries', 'settings'].map((item) => <button className={tab === item ? 'active' : ''} key={item} onClick={() => setTab(item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}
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
              {dashboard.recentInquiries.length ? <table><thead><tr><th>ID</th><th>Customer</th><th>Trek</th><th>Status</th></tr></thead><tbody>{dashboard.recentInquiries.map((item) => <tr key={item.id}><td>{item.inquiry_no}</td><td>{item.name}<small>{item.phone}</small></td><td>{item.trek_name || 'General'}</td><td><span className="status-badge">{item.status}</span></td></tr>)}</tbody></table> : <EmptyState text="No inquiries yet." />}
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
          <div className="admin-panel"><table><thead><tr><th>Inquiry</th><th>Customer</th><th>Trek</th><th>Travellers</th><th>Status</th></tr></thead><tbody>{inquiries.map((item) => <tr key={item.id}><td><strong>{item.inquiry_no}</strong><small>{item.created_at}</small></td><td>{item.name}<small>{item.phone}</small></td><td>{item.trek_name || 'General'}</td><td>{item.travelers}</td><td><select className="status-select" value={item.status} onChange={(e) => updateInquiry(item, e.target.value)}>{['New','Contacted','Follow-up','Interested','Booking Pending','Confirmed','Cancelled','Closed'].map((value) => <option key={value}>{value}</option>)}</select></td></tr>)}</tbody></table>{!inquiries.length && <EmptyState text="No inquiries yet." />}</div>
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

function App() {
  const { pathname, search: routeSearch, hash } = useLocation()
  const [treks, setTreks] = useState([])
  const [settings, setSettings] = useState({})
  const [faqs, setFaqs] = useState([])
  useEffect(() => {
    Promise.all([api('/api/treks'), api('/api/settings'), api('/api/faqs')])
      .then(([trekData, settingData, faqData]) => { setTreks(trekData); setSettings(settingData); setFaqs(faqData) })
      .catch(() => {})
  }, [])

  useEffect(() => {
    // Keep navigation predictable while allowing in-page links to use native smooth scrolling.
    if (hash) return
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname, routeSearch, hash])
  return (
    <>
      <Routes>
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={
          <>
            <Header key={`${pathname}${routeSearch}`} settings={settings} />
            <Routes>
              <Route path="/" element={<Home treks={treks} settings={settings} faqs={faqs} />} />
              <Route path="/treks" element={<TrekList key={routeSearch} />} />
              <Route path="/treks/:slug" element={<TrekDetail key={pathname} settings={settings} />} />
              <Route path="/contact" element={<ContactPage settings={settings} />} />
              <Route path="/why-us" element={<WhyUsPage />} />
            </Routes>
            <Footer settings={settings} />
          </>
        } />
      </Routes>
    </>
  )
}

export default App
