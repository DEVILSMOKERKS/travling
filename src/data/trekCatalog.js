import treksSeed from './treksSeed.json'
import himalayanRiver from '../assets/trek-gallery/himalayan-river.webp'
import himalayanValley from '../assets/trek-gallery/himalayan-valley.webp'
import mountainVillage from '../assets/trek-gallery/mountain-village.webp'
import rishikeshRiver from '../assets/trek-gallery/rishikesh-river.webp'
import rishikeshStatue from '../assets/trek-gallery/rishikesh-statue.webp'
import rishikeshTown from '../assets/trek-gallery/rishikesh-town.webp'
import snowyPeaks from '../assets/trek-gallery/snowy-peaks.webp'
import himalayanSnowHero from '../assets/trek-gallery/himalayan-snow-hero.jpg'

export const imageByKey = {
  'himalayan-river': { src: himalayanRiver, alt: 'Turquoise Himalayan river winding through alpine gorge' },
  'himalayan-valley': { src: himalayanValley, alt: 'Expansive green Himalayan valley and mountain ridges' },
  'mountain-village': { src: mountainVillage, alt: 'Traditional Himalayan mountain village beneath high peaks' },
  'rishikesh-river': { src: rishikeshRiver, alt: 'The Ganga flowing past the Himalayan foothills at Rishikesh' },
  'rishikesh-statue': { src: rishikeshStatue, alt: 'Riverside landmark along the Ganga in Rishikesh' },
  'rishikesh-town': { src: rishikeshTown, alt: 'Himalayan foothills and river valley town' },
  'snowy-peaks': { src: snowyPeaks, alt: 'Snow-covered Himalayan peaks glowing in afternoon light' },
  'himalayan-snow-hero': { src: himalayanSnowHero, alt: 'Snowfall over snow-covered Himalayan mountain peaks at twilight' },
}

export const defaultHeroImage = snowyPeaks
export const defaultFallbackImage = himalayanValley

const seedBySlug = new Map(treksSeed.map((t) => [t.slug, t]))

const defaultReviews = [
  {
    id: 'r1',
    author: 'Aarav Kulkarni',
    city: 'Pune',
    rating: 5,
    date: 'Feb 2026',
    comment: 'Seamless logistics from pickup to summit. Our trek leader checked oxygen levels twice daily and kept morale sky-high on summit morning.',
  },
  {
    id: 'r2',
    author: 'Meera Nair',
    city: 'Bengaluru',
    rating: 5,
    date: 'Jan 2026',
    comment: 'Joined as a solo female trekker and felt completely safe and supported. Food in camp was hot, fresh, and unexpectedly delicious.',
  },
  {
    id: 'r3',
    author: 'Rohan Sharma',
    city: 'New Delhi',
    rating: 5,
    date: 'Dec 2025',
    comment: 'Small group size made all the difference. Zero rush on steep sections, clean dome tents, and crystal-clear communication.',
  },
]

export function resolveImage(keyOrUrl, fallback = defaultFallbackImage) {
  if (!keyOrUrl) return fallback
  if (imageByKey[keyOrUrl]) return imageByKey[keyOrUrl].src
  return keyOrUrl
}

export function getGalleryForTrek(trek, seed) {
  const keys = seed?.galleryKeys || ['snowy-peaks', 'himalayan-valley', 'mountain-village', 'himalayan-river']
  const items = []
  if (trek.cover_image) {
    items.push({ src: resolveImage(trek.cover_image), alt: `${trek.name} cover vista`, caption: trek.destination || 'Himalaya' })
  }
  for (const key of keys) {
    const entry = imageByKey[key]
    if (entry && !items.some((item) => item.src === entry.src)) {
      items.push({ src: entry.src, alt: `${trek.name} — ${entry.alt}`, caption: trek.name })
    }
  }
  return items
}

export function normalizeDifficulty(difficulty = '') {
  const d = difficulty.toLowerCase()
  if (d.includes('difficult') || d.includes('challenging')) return 'Difficult'
  if (d === 'easy') return 'Easy'
  if (d.includes('easy') && d.includes('moderate')) return 'Easy to Moderate'
  if (d.includes('moderate')) return 'Moderate'
  return difficulty || 'Moderate'
}

export function deriveSeasonTags(bestSeason = '') {
  const s = bestSeason.toLowerCase()
  const tags = []
  if (s.includes('year') || s.includes('all')) return ['Winter', 'Spring', 'Summer', 'Autumn', 'Year-round']
  if (s.includes('dec') || s.includes('jan') || s.includes('feb') || s.includes('nov') || s.includes('winter')) tags.push('Winter')
  if (s.includes('mar') || s.includes('apr') || s.includes('may') || s.includes('spring')) tags.push('Spring')
  if (s.includes('may') || s.includes('jun') || s.includes('summer')) tags.push('Summer')
  if (s.includes('jul') || s.includes('aug') || s.includes('monsoon')) tags.push('Monsoon')
  if (s.includes('sep') || s.includes('oct') || s.includes('nov') || s.includes('autumn')) tags.push('Autumn')
  return tags.length ? [...new Set(tags)] : ['Spring', 'Autumn']
}

export function enrichTrek(rawTrek) {
  const seed = seedBySlug.get(rawTrek.slug) || {}
  const coverImage = resolveImage(rawTrek.cover_image || seed.imageKey, defaultFallbackImage)
  const priceNumber = rawTrek.price != null && rawTrek.price !== '' ? Number(rawTrek.price) : (seed.price ?? null)
  const priceMode = rawTrek.price_mode && !(rawTrek.price_mode === 'on_request' && seed.price)
    ? rawTrek.price_mode
    : (priceNumber ? 'fixed' : 'on_request')

  return {
    ...seed,
    ...rawTrek,
    cover_image: coverImage,
    price: priceNumber,
    price_mode: priceMode,
    difficulty: rawTrek.difficulty || seed.difficulty || 'Moderate',
    difficultyBucket: normalizeDifficulty(rawTrek.difficulty || seed.difficulty),
    best_season: rawTrek.best_season || seed.best_season || 'Mar to Nov',
    seasonTags: seed.seasonTags || deriveSeasonTags(rawTrek.best_season),
    rating: Number(rawTrek.rating || seed.rating || 4.8),
    reviewCount: Number(rawTrek.reviewCount || seed.reviewCount || 64),
    fitnessRequired: rawTrek.fitnessRequired || seed.fitnessRequired || 'Regular brisk walking or light jogging 3 weeks before departure.',
    thingsToCarry: rawTrek.thingsToCarry || seed.thingsToCarry || [
      'Ankle-support waterproof trekking boots',
      '3-layer thermal, fleece, and outer windproof jacket',
      '2L water bottles, sunglasses, sunscreen, and headlamp',
    ],
    reviews: rawTrek.reviews || seed.reviews || defaultReviews,
    gallery: getGalleryForTrek({ ...rawTrek, cover_image: coverImage }, seed),
    itinerary: (rawTrek.itinerary && rawTrek.itinerary.length) ? rawTrek.itinerary : (seed.itinerary || []),
    inclusions: (rawTrek.inclusions && rawTrek.inclusions.length) ? rawTrek.inclusions : (seed.inclusions || []),
    exclusions: (rawTrek.exclusions && rawTrek.exclusions.length) ? rawTrek.exclusions : (seed.exclusions || []),
    policies: (rawTrek.policies && rawTrek.policies.length) ? rawTrek.policies : (seed.policies || []),
    batches: (rawTrek.batches && rawTrek.batches.length) ? rawTrek.batches : (seed.batches || []),
  }
}

export const seededTreks = treksSeed.map(enrichTrek)

export function enrichTreks(apiTreks) {
  if (!Array.isArray(apiTreks) || apiTreks.length === 0) return seededTreks
  return apiTreks.map(enrichTrek)
}

export const testimonialsData = [
  {
    id: 1,
    name: 'Ananya Deshmukh',
    trek: 'Kuari Pass Trek',
    location: 'Mumbai',
    rating: 5,
    quote: 'Waking up to Nanda Devi glowing pink from Khullara camp is a memory for life. The small-group pace let us truly absorb every ridge without feeling rushed.',
  },
  {
    id: 2,
    name: 'Vikramaditya Rao',
    trek: 'Kedarkantha Trek',
    location: 'Hyderabad',
    rating: 5,
    quote: 'First snow trek ever and everything from microspikes to -10°C sleeping bags was spot on. Our trek leader Arjun kept safety checks rigorous yet fun.',
  },
  {
    id: 3,
    name: 'Priya Menon',
    trek: 'Valley of Flowers Trek',
    location: 'Kochi',
    rating: 5,
    quote: 'Travelled solo and instantly felt at home. Clean lodges, warm monsoon meals, and our guide knew the botanical name of every rare alpine flower.',
  },
  {
    id: 4,
    name: 'Siddharth Verma',
    trek: 'Hampta Pass Trek',
    location: 'Bengaluru',
    rating: 5,
    quote: 'Crossing from lush Kullu forests into barren Spiti valleys and camping at Chandratal felt like stepping onto another planet. Zero hidden fees.',
  },
]

export const galleryShowcase = [
  { id: 'g1', src: snowyPeaks, alt: 'High Himalayan summit ridge bathed in golden morning light', title: 'High Ridge Summits', location: 'Garhwal Himalaya · 12,500+ ft' },
  { id: 'g2', src: himalayanValley, alt: 'Green alpine meadows stretching across the high trail', title: 'Alpine Bugyal Trails', location: 'Uttarakhand Meadows' },
  { id: 'g3', src: mountainVillage, alt: 'Traditional wooden village framed by snow-capped peaks', title: 'Heritage Base Villages', location: 'Sankri & Joshimath' },
  { id: 'g4', src: himalayanRiver, alt: 'Glacial turquoise river carving through pine gorges', title: 'Glacial River Valleys', location: 'Alaknanda & Chandra Basins' },
  { id: 'g5', src: rishikeshRiver, alt: 'Sunrise along the Ganga foothills near Rishikesh', title: 'Rishikesh Hub', location: 'Foothills Pickup Point' },
  { id: 'g6', src: rishikeshTown, alt: 'Mountain valley and river bridge at dawn', title: 'Trailhead Journeys', location: 'Gateway to the Peaks' },
]
