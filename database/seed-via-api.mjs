/**
 * Idempotent seed script using ONLY existing admin API routes.
 * Usage:
 *   1. Start the backend API (`npm run dev:api`)
 *   2. Run: `node --env-file-if-exists=.env database/seed-via-api.mjs`
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const seedFile = path.resolve(__dirname, '../src/data/treksSeed.json')
const treks = JSON.parse(fs.readFileSync(seedFile, 'utf8'))

const baseUrl = process.env.API_BASE_URL || `http://127.0.0.1:${process.env.PORT || 3001}`
const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@himalayan.com'
const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'admin123'

async function request(route, options = {}, token = '') {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${baseUrl}${route}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`${route} -> ${res.status}: ${data.error || 'Request failed'}`)
  return data
}

async function main() {
  const { token } = await request('/api/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: adminEmail, password: adminPassword }),
  })

  const existing = await request('/api/admin/treks', { method: 'GET' }, token)
  const existingBySlug = new Map(existing.map((t) => [t.slug, t]))

  for (const trek of treks) {
    if (existingBySlug.has(trek.slug)) {
      console.log(`Skipping existing trek: ${trek.slug}`)
      continue
    }

    const created = await request('/api/admin/treks', {
      method: 'POST',
      body: JSON.stringify({
        name: trek.name,
        slug: trek.slug,
        short_description: trek.short_description,
        full_description: trek.full_description,
        destination: trek.destination,
        starting_point: trek.starting_point,
        category: trek.category,
        difficulty: trek.difficulty,
        nights: trek.nights,
        days: trek.days,
        altitude: trek.altitude,
        temperature: trek.temperature,
        best_season: trek.best_season,
        price_mode: trek.price_mode || 'fixed',
        price: trek.price,
        gst_percent: trek.gst_percent ?? 5,
        cover_image: trek.cover_image || '',
        status: 'published',
        featured: Boolean(trek.featured),
        display_order: trek.display_order || 0,
      }),
    }, token)

    for (const day of trek.itinerary || []) {
      await request(`/api/admin/treks/${created.id}/itinerary`, {
        method: 'POST',
        body: JSON.stringify(day),
      }, token)
    }

    for (const batch of trek.batches || []) {
      await request('/api/admin/batches', {
        method: 'POST',
        body: JSON.stringify({
          trek_id: created.id,
          departure_date: batch.departure_date,
          return_date: batch.return_date,
          total_seats: batch.total_seats,
          booked_seats: batch.booked_seats,
          price: batch.price,
          status: batch.status,
          notes: batch.notes,
        }),
      }, token)
    }

    console.log(`Seeded trek: ${trek.name} (id=${created.id})`)
  }

  console.log('Seed complete.')
}

main().catch((err) => {
  console.error('Seed failed:', err.message)
  process.exitCode = 1
})
