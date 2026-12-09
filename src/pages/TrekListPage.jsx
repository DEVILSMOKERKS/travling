import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Button from '../components/Button.jsx'
import { CloseIcon, FilterIcon, SearchIcon } from '../components/Icons.jsx'
import TrekCard, { TrekCardSkeleton } from '../components/TrekCard.jsx'
import { defaultHeroImage, enrichTreks, seededTreks } from '../data/trekCatalog.js'

const MAX_PRICE_LIMIT = 20000
const DIFFICULTY_OPTIONS = ['Easy', 'Easy to Moderate', 'Moderate', 'Difficult']
const DURATION_OPTIONS = [
  { value: '1-3', label: '1–3 Days' },
  { value: '4-6', label: '4–6 Days' },
  { value: '7+', label: '7+ Days' },
]
const SEASON_OPTIONS = ['Winter', 'Spring', 'Summer', 'Monsoon', 'Autumn', 'Year-round']
const CATEGORY_PILLS = [
  { value: '', label: 'All Trips' },
  { value: 'Winter', label: 'Winter Snow' },
  { value: 'Weekend', label: 'Weekend Escapes' },
  { value: 'Alpine Lakes', label: 'Alpine Lakes' },
  { value: 'Crossover Pass', label: 'Crossover Passes' },
  { value: 'Meadow', label: 'Meadows & Valleys' },
  { value: 'High Altitude', label: 'High Altitude' },
]
const SORT_OPTIONS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'duration-asc', label: 'Duration: Short to Long' },
  { value: 'rating-desc', label: 'Highest Rated' },
]

function readFiltersFromParams(params) {
  return {
    search: params.get('search') || '',
    difficulty: params.get('difficulty') || '',
    duration: params.get('duration') || '',
    maxPrice: Number(params.get('maxPrice')) || MAX_PRICE_LIMIT,
    season: params.get('season') || '',
    region: params.get('region') || params.get('destination') || '',
    category: params.get('category') || '',
    sort: params.get('sort') || 'popular',
  }
}

export default function TrekListPage({ initialTreks = [] }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [treks, setTreks] = useState(() => (initialTreks.length ? initialTreks : []))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryToken, setRetryToken] = useState(0)
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false)

  const filters = useMemo(() => readFiltersFromParams(searchParams), [searchParams])
  const [draftSearch, setDraftSearch] = useState(null)
  const searchInput = draftSearch ?? filters.search

  const updateParam = useCallback(
    (patch) => {
      const next = new URLSearchParams(searchParams)
      Object.entries(patch).forEach(([key, value]) => {
        if (!value || (key === 'maxPrice' && Number(value) >= MAX_PRICE_LIMIT) || (key === 'sort' && value === 'popular')) {
          next.delete(key)
        } else {
          next.set(key, String(value))
        }
      })
      if ('region' in patch) next.delete('destination')
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams]
  )

  useEffect(() => {
    if (draftSearch === null) return undefined
    const timer = window.setTimeout(() => {
      const trimmed = draftSearch.trim()
      if (trimmed !== filters.search) {
        updateParam({ search: trimmed })
      }
      setDraftSearch(null)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [draftSearch, filters.search, updateParam])

  useEffect(() => {
    let active = true
    async function fetchCatalog() {
      try {
        const response = await fetch('/api/treks')
        const contentType = response.headers.get('content-type') || ''
        if (!active) return
        if (response.status === 404 || (response.ok && !contentType.includes('application/json'))) {
          setTreks(seededTreks)
          return
        }
        if (!response.ok) {
          const errData = await response.json().catch(() => ({}))
          throw new Error(errData.error || 'Unable to load treks from server')
        }
        const data = await response.json()
        if (active) setTreks(enrichTreks(data))
      } catch (err) {
        if (!active) return
        if (initialTreks.length) {
          setTreks(initialTreks)
        } else {
          setError(err.message || 'Could not load treks. Please retry.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    void fetchCatalog()
    return () => { active = false }
  }, [initialTreks, retryToken])

  const loadTreks = () => {
    setLoading(true)
    setError('')
    setRetryToken((n) => n + 1)
  }

  useEffect(() => {
    if (!mobileSheetOpen) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileSheetOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileSheetOpen])

  const regionOptions = useMemo(
    () => [...new Set(treks.map((t) => t.destination).filter(Boolean))].sort(),
    [treks]
  )

  const filteredTreks = useMemo(() => {
    const q = filters.search.toLowerCase()
    const list = treks.filter((trek) => {
      if (q) {
        const hay = `${trek.name} ${trek.destination} ${trek.starting_point} ${trek.category} ${trek.best_season}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      if (filters.difficulty) {
        const diff = (trek.difficulty || '').toLowerCase()
        const target = filters.difficulty.toLowerCase()
        if (target === 'difficult') {
          if (!diff.includes('difficult') && !diff.includes('challenging')) return false
        } else if (target === 'easy') {
          if (diff !== 'easy') return false
        } else if (diff !== target && !diff.includes(target)) {
          return false
        }
      }
      if (filters.duration) {
        const days = Number(trek.days) || 0
        if (filters.duration === '1-3' && (days < 1 || days > 3)) return false
        if (filters.duration === '4-6' && (days < 4 || days > 6)) return false
        if (filters.duration === '7+' && days < 7) return false
      }
      if (filters.maxPrice < MAX_PRICE_LIMIT) {
        const price = Number(trek.price) || 0
        if (price > filters.maxPrice) return false
      }
      if (filters.season) {
        const tags = (trek.seasonTags || []).map((s) => s.toLowerCase())
        const seasonRaw = (trek.best_season || '').toLowerCase()
        const targetSeason = filters.season.toLowerCase()
        if (!tags.includes(targetSeason) && !seasonRaw.includes(targetSeason)) return false
      }
      if (filters.region) {
        if ((trek.destination || '').toLowerCase() !== filters.region.toLowerCase()) return false
      }
      if (filters.category) {
        const catHay = `${trek.category || ''} ${trek.name || ''}`.toLowerCase()
        if (!catHay.includes(filters.category.toLowerCase())) return false
      }
      return true
    })

    const sorted = [...list]
    if (filters.sort === 'price-asc') {
      sorted.sort((a, b) => (Number(a.price) || 999999) - (Number(b.price) || 999999))
    } else if (filters.sort === 'price-desc') {
      sorted.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0))
    } else if (filters.sort === 'duration-asc') {
      sorted.sort((a, b) => (Number(a.days) || 99) - (Number(b.days) || 99))
    } else if (filters.sort === 'rating-desc') {
      sorted.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || (a.display_order || 99) - (b.display_order || 99))
    }
    return sorted
  }, [treks, filters])

  const resetAllFilters = () => {
    setDraftSearch(null)
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  const activeChips = []
  if (filters.search) activeChips.push({ key: 'search', label: `Search: "${filters.search}"`, clear: () => { setDraftSearch(null); updateParam({ search: '' }) } })
  if (filters.difficulty) activeChips.push({ key: 'difficulty', label: `Difficulty: ${filters.difficulty}`, clear: () => updateParam({ difficulty: '' }) })
  if (filters.duration) activeChips.push({ key: 'duration', label: `Duration: ${filters.duration} days`, clear: () => updateParam({ duration: '' }) })
  if (filters.maxPrice < MAX_PRICE_LIMIT) activeChips.push({ key: 'maxPrice', label: `Under ₹${filters.maxPrice.toLocaleString('en-IN')}`, clear: () => updateParam({ maxPrice: MAX_PRICE_LIMIT }) })
  if (filters.season) activeChips.push({ key: 'season', label: `Season: ${filters.season}`, clear: () => updateParam({ season: '' }) })
  if (filters.region) activeChips.push({ key: 'region', label: `Region: ${filters.region}`, clear: () => updateParam({ region: '' }) })
  if (filters.category) activeChips.push({ key: 'category', label: `Style: ${filters.category}`, clear: () => updateParam({ category: '' }) })

  const filterControls = (
    <>
      <div className="filter-field">
        <label htmlFor="filter-difficulty">Difficulty</label>
        <select
          id="filter-difficulty"
          value={filters.difficulty}
          onChange={(e) => updateParam({ difficulty: e.target.value })}
        >
          <option value="">All levels</option>
          {DIFFICULTY_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-duration">Duration</label>
        <select
          id="filter-duration"
          value={filters.duration}
          onChange={(e) => updateParam({ duration: e.target.value })}
        >
          <option value="">Any duration</option>
          {DURATION_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-season">Best season</label>
        <select
          id="filter-season"
          value={filters.season}
          onChange={(e) => updateParam({ season: e.target.value })}
        >
          <option value="">All seasons</option>
          {SEASON_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-region">Region / State</label>
        <select
          id="filter-region"
          value={filters.region}
          onChange={(e) => updateParam({ region: e.target.value })}
        >
          <option value="">All regions</option>
          {regionOptions.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      <div className="filter-field filter-price-field">
        <label htmlFor="filter-price">
          Max price: <strong>{filters.maxPrice >= MAX_PRICE_LIMIT ? 'Any' : `₹${filters.maxPrice.toLocaleString('en-IN')}`}</strong>
        </label>
        <input
          id="filter-price"
          type="range"
          min="2500"
          max={MAX_PRICE_LIMIT}
          step="500"
          value={filters.maxPrice}
          onChange={(e) => updateParam({ maxPrice: Number(e.target.value) })}
        />
      </div>

      <div className="filter-field">
        <label htmlFor="filter-sort">Sort by</label>
        <select
          id="filter-sort"
          value={filters.sort}
          onChange={(e) => updateParam({ sort: e.target.value })}
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
    </>
  )

  return (
    <main className="catalog-page">
      <section className="catalog-banner">
        <img
          src={defaultHeroImage}
          alt="Snow-covered Himalayan ridges"
          className="catalog-banner-bg"
          width="1600"
          height="900"
          fetchPriority="high"
        />
        <div className="catalog-banner-overlay" aria-hidden="true" />
        <div className="container catalog-banner-content">
          <p className="eyebrow eyebrow-light">Explore the Himalaya</p>
          <h1>Find your next trail</h1>
          <p>Small-group departures across Uttarakhand, Himachal Pradesh, Kashmir &amp; Sikkim, led by certified local guides.</p>
        </div>
      </section>

      <div className="catalog-filter-sticky">
        <div className="container">
          <div className="catalog-search-bar">
            <div className="search-input-wrap">
              <SearchIcon className="icon-sm search-input-icon" />
              <label htmlFor="trek-search-input" className="sr-only">Search treks by name or region</label>
              <input
                id="trek-search-input"
                type="search"
                value={searchInput}
                onChange={(e) => setDraftSearch(e.target.value)}
                placeholder="Search treks, peaks, or states (e.g. Kedarkantha, Uttarakhand)..."
              />
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm mobile-filter-trigger"
              onClick={() => setMobileSheetOpen(true)}
            >
              <FilterIcon className="icon-xs" />
              <span>Filters{activeChips.length ? ` (${activeChips.length})` : ''}</span>
            </button>

            <div className="desktop-filter-row">
              {filterControls}
            </div>
          </div>

          <div className="catalog-category-pills" role="group" aria-label="Filter by travel style">
            {CATEGORY_PILLS.map((pill) => (
              <button
                key={pill.label}
                type="button"
                className={`catalog-vibe-pill ${filters.category === pill.value ? 'is-active' : ''}`}
                onClick={() => updateParam({ category: pill.value })}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="catalog-results-meta">
            <p className="results-count" aria-live="polite">
              {loading ? 'Loading treks...' : `${filteredTreks.length} trek${filteredTreks.length === 1 ? '' : 's'} found`}
            </p>

            {activeChips.length > 0 && (
              <div className="active-filter-chips">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    className="filter-chip"
                    onClick={chip.clear}
                    aria-label={`Remove filter ${chip.label}`}
                  >
                    <span>{chip.label}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
                <button type="button" className="filter-reset-link" onClick={resetAllFilters}>
                  Reset all
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileSheetOpen && (
        <div
          className="filter-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Filter treks"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileSheetOpen(false)
          }}
        >
          <div className="filter-sheet">
            <div className="filter-sheet-header">
              <h2>Filter &amp; Sort Treks</h2>
              <button
                type="button"
                className="filter-sheet-close"
                aria-label="Close filters"
                onClick={() => setMobileSheetOpen(false)}
              >
                <CloseIcon className="icon-sm" />
              </button>
            </div>
            <div className="filter-sheet-body">{filterControls}</div>
            <div className="filter-sheet-footer">
              <Button variant="secondary" size="md" onClick={resetAllFilters}>
                Reset
              </Button>
              <Button variant="primary" size="md" onClick={() => setMobileSheetOpen(false)}>
                Show {filteredTreks.length} Trek{filteredTreks.length === 1 ? '' : 's'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <section className="section catalog-results-section">
        <div className="container">
          {loading ? (
            <div className="trek-grid" aria-label="Loading treks">
              {Array.from({ length: 6 }).map((_, idx) => (
                <TrekCardSkeleton key={idx} />
              ))}
            </div>
          ) : error ? (
            <div className="state-card state-error" role="alert">
              <h2>Unable to load treks</h2>
              <p>{error}</p>
              <div className="state-actions">
                <Button variant="primary" size="md" onClick={loadTreks}>
                  Retry
                </Button>
                <Button variant="secondary" size="md" onClick={() => { setError(''); setTreks(seededTreks) }}>
                  Browse Offline Catalog
                </Button>
              </div>
            </div>
          ) : filteredTreks.length > 0 ? (
            <div className="trek-grid">
              {filteredTreks.map((trek) => (
                <TrekCard key={trek.id || trek.slug} trek={trek} />
              ))}
            </div>
          ) : (
            <div className="state-card state-empty">
              <h2>No treks match your filters</h2>
              <p>Try widening your price range, clearing the search text, or resetting all filters.</p>
              <Button variant="primary" size="md" onClick={resetAllFilters}>
                Reset Filters
              </Button>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
