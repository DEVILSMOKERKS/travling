import express from 'express'
import multer from 'multer'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const port = Number(process.env.PORT || 3001)
const jwtSecret = process.env.JWT_SECRET || 'development-only-change-me'
const databaseConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
}
const databaseName = process.env.DB_NAME || 'himalayan_trails'

if (!/^[a-zA-Z0-9_]+$/.test(databaseName)) {
  throw new Error('DB_NAME may contain only letters, numbers, and underscores')
}

fs.mkdirSync(path.join(__dirname, 'uploads'), { recursive: true })

let db

async function execute(sql, values = []) {
  const [result] = await db.execute(sql, values)
  return result
}

async function one(sql, values = []) {
  const [rows] = await db.execute(sql, values)
  return rows[0] || null
}

async function many(sql, values = []) {
  const [rows] = await db.execute(sql, values)
  return rows
}

async function initializeDatabase() {
  const bootstrap = await mysql.createConnection(databaseConfig)
  try {
    await bootstrap.query(
      `CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    )
  } finally {
    await bootstrap.end()
  }

  db = mysql.createPool({
    ...databaseConfig,
    database: databaseName,
    waitForConnections: true,
    connectionLimit: 10,
    charset: 'utf8mb4',
  })

  const schema = fs.readFileSync(path.join(__dirname, 'database', 'schema.sql'), 'utf8')
  for (const statement of schema.split(';').map((part) => part.trim()).filter(Boolean)) {
    await db.query(statement)
  }

  const userCount = Number((await one('SELECT COUNT(*) AS count FROM users')).count)
  if (userCount === 0) {
    await execute('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', [
      'Administrator',
      'admin@himalayan.com',
      bcrypt.hashSync('admin123', 10),
      'admin',
    ])
  }

  const trekCount = Number((await one('SELECT COUNT(*) AS count FROM treks')).count)
  if (trekCount === 0) {
    const result = await execute(`
      INSERT INTO treks (name, slug, short_description, full_description, destination, starting_point,
        category, difficulty, nights, days, altitude, temperature, best_season, price_mode,
        gst_percent, cover_image, status, featured, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'Kuari Pass Trek',
      'kuari-pass-trek',
      'A rewarding Himalayan journey through forests, campsites and a spectacular summit.',
      'Walk beneath towering Himalayan peaks on the classic Kuari Pass route. This 6-day trek combines oak and rhododendron forests, wide mountain campsites, traditional villages and a memorable summit day.',
      'Uttarakhand',
      'Rishikesh',
      'Winter Trek',
      'Easy to Moderate',
      5,
      6,
      '12,516 ft',
      '+5°C to -5°C',
      'November to April',
      'on_request',
      5,
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=85',
      'published',
      1,
      1,
    ])
    const trekId = result.insertId
    const itinerary = [
      [1, 'Rishikesh to Joshimath', 'Rishikesh – Joshimath', 'Begin with a scenic road journey to Joshimath.', '6,150 ft', '', '', '260 km', 'Approximately 9 hours', 'Dinner', 'Guest house on Double / Triple / Quad Sharing Basis'],
      [2, 'Gulling Campsite', 'Dhak – Gulling Top', 'Drive to Dhak and trek through forest trails to Gulling Top.', '9,600 ft', '3 km', 'Approximately 4 hours', '12 km', 'Approximately 30 minutes', 'Breakfast, Lunch, Evening Snacks & Dinner', 'Tents on Double / Triple Sharing Basis'],
      [3, 'Khullara Campsite', 'Gulling Top – Khullara', 'Ascend gradually across open terrain to the Khullara campsite.', '9,600 ft to 11,070 ft', '6 km', 'Approximately 5 hours', '', '', 'Breakfast, Lunch, Evening Snacks & Dinner', 'Tents on Double / Triple Sharing Basis'],
      [4, 'Kuari Pass Summit', 'Khullara – Kuari Pass – Khullara', 'Summit day with panoramic Himalayan views before returning to camp.', '11,070 ft to 12,516 ft', '8 km', 'Approximately 7 hours', '', '', 'Breakfast, Lunch, Evening Snacks & Dinner', 'Tents on Double / Triple Sharing Basis'],
      [5, 'Back to Joshimath', 'Khullara – Dhak – Joshimath', 'Descend from Khullara to Dhak and drive to Joshimath.', '11,070 ft to 6,150 ft', '8 km', 'Approximately 7 hours', '12 km', 'Approximately 30 minutes', 'Breakfast, Lunch, Evening Snacks & Dinner', 'Guest house on Double / Triple / Quad Sharing Basis'],
      [6, 'Way Back to Rishikesh', 'Joshimath – Rishikesh', 'Complete the journey back to Rishikesh with mountain memories.', '6,150 ft', '', '', '260 km', 'Approximately 9 hours', 'Breakfast', ''],
    ]
    for (const day of itinerary) {
      await execute(`INSERT INTO itinerary_days
        (trek_id, day_number, title, route, description, altitude, trek_distance, trek_duration, drive_distance, drive_duration, meals, accommodation)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [trekId, ...day])
    }

    const itemGroups = [
      ['inclusion', [
        'Trek team greeting on arrival at Joshimath',
        'Guest house accommodation on Day 1 and Day 5',
        'Alpine Dome tents on Day 2, Day 3 and Day 4',
        'All vegetarian meals from Day 1 dinner to Day 6 breakfast',
        'Certified trek leader and skilled local staff',
        'Sleeping bags, sleeping mats and trek essentials',
        'Forest permits and camping fees',
        'Transport from Rishikesh',
      ]],
      ['exclusion', [
        '5% GST',
        'Personal insurance and trekking essentials',
        'Mineral water, beverages and snacks',
        'Camera or drone permissions',
      ]],
      ['policy', [
        'Medical / Personal Choice: No refund or reschedule is provided if the trek is incomplete after arrival due to medical emergency or personal choice.',
        'Government Guideline: Additional costs arising from changes in government travel or trekking guidelines may be charged separately.',
      ]],
    ]
    for (const [type, items] of itemGroups) {
      for (const [index, text] of items.entries()) {
        await execute('INSERT INTO trek_items (trek_id, type, text, display_order) VALUES (?, ?, ?, ?)',
          [trekId, type, text, index])
      }
    }

    await execute(`INSERT INTO trek_batches
      (trek_id, departure_date, return_date, total_seats, booked_seats, status, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)`, [trekId, '2026-12-12', '2026-12-17', 12, 3, 'Filling Fast', 'Winter batch'])
    await execute('INSERT INTO faqs (question, answer, display_order) VALUES (?, ?, ?)', [
      'Is Kuari Pass suitable for beginners?',
      'This trek is rated Easy to Moderate and is suitable for reasonably fit first-time trekkers with preparation.',
      1,
    ])
    await execute('INSERT INTO faqs (question, answer, display_order) VALUES (?, ?, ?)', [
      'What is the best season for Kuari Pass?',
      'The preferred season is November to April, especially for snow views.',
      2,
    ])
  }

  await execute(`INSERT IGNORE INTO settings (\`key\`, value) VALUES
    ('site_name', 'Himalayan Trails'),
    ('phone', '+91 98765 43210'),
    ('email', 'hello@himalayantrails.com'),
    ('whatsapp', '919876543210'),
    ('hero_title', 'Walk beyond the ordinary'),
    ('hero_subtitle', 'Small-group Himalayan treks, thoughtfully led and deeply memorable.')
  `)
}

app.use(express.json({ limit: '2mb' }))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

function signUser(user) {
  return jwt.sign({ id: user.id, role: user.role, name: user.name }, jwtSecret, { expiresIn: '8h' })
}

function auth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Authentication required' })
  try {
    req.user = jwt.verify(token, jwtSecret)
    next()
  } catch {
    res.status(401).json({ error: 'Invalid or expired session' })
  }
}

async function trekForApi(row) {
  if (!row) return null
  const [itinerary, items, batches] = await Promise.all([
    many('SELECT * FROM itinerary_days WHERE trek_id = ? ORDER BY day_number', [row.id]),
    many('SELECT * FROM trek_items WHERE trek_id = ? ORDER BY type, display_order', [row.id]),
    many('SELECT * FROM trek_batches WHERE trek_id = ? ORDER BY departure_date', [row.id]),
  ])
  return {
    ...row,
    featured: Boolean(row.featured),
    itinerary,
    inclusions: items.filter((item) => item.type === 'inclusion').map((item) => item.text),
    exclusions: items.filter((item) => item.type === 'exclusion').map((item) => item.text),
    policies: items.filter((item) => item.type === 'policy').map((item) => item.text),
    batches,
  }
}

app.post('/api/admin/auth/login', async (req, res) => {
  const { email, password } = req.body
  const user = await one('SELECT * FROM users WHERE email = ?', [email])
  if (!user || !bcrypt.compareSync(password || '', user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }
  res.json({ token: signUser(user), user: { id: user.id, name: user.name, email: user.email, role: user.role } })
})

app.get('/api/settings', async (_req, res) => {
  const rows = await many('SELECT `key`, value FROM settings')
  res.json(Object.fromEntries(rows.map((row) => [row.key, row.value])))
})

app.get('/api/treks', async (req, res) => {
  const search = (req.query.search || '').toLowerCase()
  const destination = (req.query.destination || '').toLowerCase()
  const difficulty = (req.query.difficulty || '').toLowerCase()
  let rows = await many("SELECT * FROM treks WHERE status = 'published' ORDER BY display_order, id")
  if (search) rows = rows.filter((row) => `${row.name} ${row.destination} ${row.starting_point} ${row.category}`.toLowerCase().includes(search))
  if (destination) rows = rows.filter((row) => (row.destination || '').toLowerCase() === destination)
  if (difficulty) rows = rows.filter((row) => (row.difficulty || '').toLowerCase().includes(difficulty))
  const treks = await Promise.all(rows.map(async (row) => {
    const full = await trekForApi(row)
    const availableSeats = full.batches.reduce((sum, batch) => sum + Math.max(0, batch.total_seats - batch.booked_seats), 0)
    return { ...full, availableSeats }
  }))
  res.json(treks)
})

app.get('/api/treks/:slug', async (req, res) => {
  const row = await one("SELECT * FROM treks WHERE slug = ? AND status = 'published'", [req.params.slug])
  if (!row) return res.status(404).json({ error: 'Trek not found' })
  res.json(await trekForApi(row))
})

app.get('/api/faqs', async (_req, res) => res.json(await many('SELECT * FROM faqs ORDER BY display_order')))

app.post('/api/inquiries', async (req, res) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {}
  const { name, phone, email, trekId, batchId, travelers, pickup, message } = body
  if (typeof name !== 'string' || !name.trim() || typeof phone !== 'string' || !phone.trim()) {
    return res.status(400).json({ error: 'Name and phone are required' })
  }
  if (name.trim().length > 120 || phone.trim().length > 40) {
    return res.status(400).json({ error: 'Name or phone is too long' })
  }

  const normalizedEmail = email == null ? '' : email
  if (typeof normalizedEmail !== 'string') return res.status(400).json({ error: 'Email must be text' })
  const trimmedEmail = normalizedEmail.trim()
  if (trimmedEmail.length > 254 || (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail))) {
    return res.status(400).json({ error: 'Enter a valid email address' })
  }

  const trekIdValue = trekId == null || trekId === '' ? null : Number(trekId)
  const batchIdValue = batchId == null || batchId === '' ? null : Number(batchId)
  if (trekIdValue !== null && (!Number.isSafeInteger(trekIdValue) || trekIdValue < 1)) {
    return res.status(400).json({ error: 'Selected trek is invalid' })
  }
  if (batchIdValue !== null && (!Number.isSafeInteger(batchIdValue) || batchIdValue < 1)) {
    return res.status(400).json({ error: 'Selected departure is invalid' })
  }
  if (trekIdValue !== null && !(await one('SELECT id FROM treks WHERE id = ?', [trekIdValue]))) {
    return res.status(400).json({ error: 'Selected trek is invalid' })
  }
  if (batchIdValue !== null) {
    const batch = await one('SELECT trek_id FROM trek_batches WHERE id = ?', [batchIdValue])
    if (!batch || trekIdValue === null || batch.trek_id !== trekIdValue) {
      return res.status(400).json({ error: 'Selected departure does not match the trek' })
    }
  }

  const travelerCount = travelers == null || travelers === '' ? 1 : Number(travelers)
  if (!Number.isSafeInteger(travelerCount) || travelerCount < 1) {
    return res.status(400).json({ error: 'Travellers must be a positive whole number' })
  }

  const pickupValue = pickup == null ? '' : pickup
  const messageValue = message == null ? '' : message
  if (typeof pickupValue !== 'string' || typeof messageValue !== 'string') {
    return res.status(400).json({ error: 'Pickup and message must be text' })
  }
  if (pickupValue.length > 160 || messageValue.length > 4000) {
    return res.status(400).json({ error: 'Pickup or message is too long' })
  }

  const inquiryNo = `HT-${Date.now().toString().slice(-8)}`
  const result = await execute(`INSERT INTO inquiries
    (inquiry_no, name, phone, email, trek_id, batch_id, travelers, pickup, message)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  [inquiryNo, name.trim(), phone.trim(), trimmedEmail, trekIdValue, batchIdValue, travelerCount, pickupValue.trim(), messageValue.trim()])
  res.status(201).json({ id: result.insertId, inquiryNo, message: 'Inquiry received' })
})

app.get('/api/admin/dashboard', auth, async (_req, res) => {
  const totalTreks = Number((await one('SELECT COUNT(*) AS count FROM treks')).count)
  const publishedTreks = Number((await one("SELECT COUNT(*) AS count FROM treks WHERE status = 'published'")).count)
  const draftTreks = Number((await one("SELECT COUNT(*) AS count FROM treks WHERE status = 'draft'")).count)
  const upcomingBatches = Number((await one('SELECT COUNT(*) AS count FROM trek_batches WHERE departure_date >= CURRENT_DATE()')).count)
  const totalInquiries = Number((await one('SELECT COUNT(*) AS count FROM inquiries')).count)
  const newInquiries = Number((await one("SELECT COUNT(*) AS count FROM inquiries WHERE status = 'New'")).count)
  const recentInquiries = await many(`
    SELECT i.*, t.name AS trek_name
    FROM inquiries i LEFT JOIN treks t ON t.id = i.trek_id
    ORDER BY i.created_at DESC LIMIT 5
  `)
  res.json({ totalTreks, publishedTreks, draftTreks, upcomingBatches, totalInquiries, newInquiries, recentInquiries })
})

app.get('/api/admin/treks', auth, async (_req, res) => {
  const rows = await many('SELECT * FROM treks ORDER BY display_order, id')
  res.json(await Promise.all(rows.map(trekForApi)))
})

app.post('/api/admin/treks', auth, async (req, res) => {
  const b = req.body
  if (!b.name?.trim()) return res.status(400).json({ error: 'Trek name is required' })
  const slug = (b.slug || b.name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  try {
    const result = await execute(`INSERT INTO treks
      (name, slug, short_description, full_description, destination, starting_point, category, difficulty,
       nights, days, altitude, temperature, best_season, price_mode, price, gst_percent, cover_image, status, featured, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [b.name.trim(), slug, b.short_description || '', b.full_description || '', b.destination || '', b.starting_point || '',
      b.category || '', b.difficulty || '', Number(b.nights) || 0, Number(b.days) || 0, b.altitude || '',
      b.temperature || '', b.best_season || '', b.price_mode || 'on_request', b.price || null,
      Number(b.gst_percent) || 5, b.cover_image || '', b.status || 'draft', b.featured ? 1 : 0, Number(b.display_order) || 0])
    res.status(201).json(await trekForApi(await one('SELECT * FROM treks WHERE id = ?', [result.insertId])))
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'A trek with this slug already exists' })
    throw error
  }
})

app.put('/api/admin/treks/:id', auth, async (req, res) => {
  const b = req.body
  const current = await one('SELECT * FROM treks WHERE id = ?', [req.params.id])
  if (!current) return res.status(404).json({ error: 'Trek not found' })
  const slug = b.slug || current.slug
  try {
    await execute(`UPDATE treks SET name=?, slug=?, short_description=?, full_description=?, destination=?,
      starting_point=?, category=?, difficulty=?, nights=?, days=?, altitude=?, temperature=?,
      best_season=?, price_mode=?, price=?, gst_percent=?, cover_image=?, status=?, featured=?,
      display_order=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
    [b.name || current.name, slug, b.short_description ?? current.short_description,
      b.full_description ?? current.full_description, b.destination ?? current.destination,
      b.starting_point ?? current.starting_point, b.category ?? current.category,
      b.difficulty ?? current.difficulty, b.nights ?? current.nights, b.days ?? current.days,
      b.altitude ?? current.altitude, b.temperature ?? current.temperature, b.best_season ?? current.best_season,
      b.price_mode ?? current.price_mode, b.price ?? current.price, b.gst_percent ?? current.gst_percent,
      b.cover_image ?? current.cover_image, b.status ?? current.status, b.featured ? 1 : 0,
      b.display_order ?? current.display_order, req.params.id])
    res.json(await trekForApi(await one('SELECT * FROM treks WHERE id = ?', [req.params.id])))
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'A trek with this slug already exists' })
    throw error
  }
})

app.delete('/api/admin/treks/:id', auth, async (req, res) => {
  await execute('DELETE FROM treks WHERE id = ?', [req.params.id])
  res.status(204).end()
})

app.post('/api/admin/treks/:id/itinerary', auth, async (req, res) => {
  const b = req.body
  const result = await execute(`INSERT INTO itinerary_days
    (trek_id, day_number, title, route, description, altitude, trek_distance, trek_duration, drive_distance, drive_duration, meals, accommodation, image)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  [req.params.id, Number(b.day_number), b.title || `Day ${b.day_number}`, b.route || '', b.description || '',
    b.altitude || '', b.trek_distance || '', b.trek_duration || '', b.drive_distance || '', b.drive_duration || '',
    b.meals || '', b.accommodation || '', b.image || ''])
  res.status(201).json(await one('SELECT * FROM itinerary_days WHERE id = ?', [result.insertId]))
})

app.put('/api/admin/itinerary/:dayId', auth, async (req, res) => {
  const b = req.body
  await execute(`UPDATE itinerary_days SET day_number=?, title=?, route=?, description=?, altitude=?,
    trek_distance=?, trek_duration=?, drive_distance=?, drive_duration=?, meals=?, accommodation=?, image=? WHERE id=?`,
  [b.day_number, b.title, b.route || '', b.description || '', b.altitude || '', b.trek_distance || '',
    b.trek_duration || '', b.drive_distance || '', b.drive_duration || '', b.meals || '',
    b.accommodation || '', b.image || '', req.params.dayId])
  res.json(await one('SELECT * FROM itinerary_days WHERE id = ?', [req.params.dayId]))
})

app.delete('/api/admin/itinerary/:dayId', auth, async (req, res) => {
  await execute('DELETE FROM itinerary_days WHERE id = ?', [req.params.dayId])
  res.status(204).end()
})

app.get('/api/admin/batches', auth, async (_req, res) => {
  res.json(await many('SELECT b.*, t.name AS trek_name FROM trek_batches b LEFT JOIN treks t ON t.id=b.trek_id ORDER BY b.departure_date'))
})

app.post('/api/admin/batches', auth, async (req, res) => {
  const b = req.body
  if (!b.trek_id || !b.departure_date) return res.status(400).json({ error: 'Trek and departure date are required' })
  const result = await execute(`INSERT INTO trek_batches
    (trek_id, departure_date, return_date, total_seats, booked_seats, price, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  [b.trek_id, b.departure_date, b.return_date || null, Number(b.total_seats) || 12,
    Number(b.booked_seats) || 0, b.price || null, b.status || 'Open', b.notes || ''])
  res.status(201).json(await one('SELECT * FROM trek_batches WHERE id = ?', [result.insertId]))
})

app.put('/api/admin/batches/:id', auth, async (req, res) => {
  const b = req.body
  await execute(`UPDATE trek_batches SET departure_date=?, return_date=?, total_seats=?, booked_seats=?, price=?, status=?, notes=? WHERE id=?`,
  [b.departure_date, b.return_date || null, Number(b.total_seats) || 12, Number(b.booked_seats) || 0,
    b.price || null, b.status || 'Open', b.notes || '', req.params.id])
  res.json(await one('SELECT * FROM trek_batches WHERE id = ?', [req.params.id]))
})

app.delete('/api/admin/batches/:id', auth, async (req, res) => {
  await execute('DELETE FROM trek_batches WHERE id = ?', [req.params.id])
  res.status(204).end()
})

app.get('/api/admin/inquiries', auth, async (_req, res) => {
  res.json(await many(`
    SELECT i.*, t.name AS trek_name, b.departure_date AS batch_date
    FROM inquiries i LEFT JOIN treks t ON t.id=i.trek_id LEFT JOIN trek_batches b ON b.id=i.batch_id
    ORDER BY i.created_at DESC
  `))
})

app.put('/api/admin/inquiries/:id', auth, async (req, res) => {
  await execute('UPDATE inquiries SET status=?, internal_notes=? WHERE id=?',
    [req.body.status || 'New', req.body.internal_notes || '', req.params.id])
  res.json(await one('SELECT * FROM inquiries WHERE id=?', [req.params.id]))
})

app.delete('/api/admin/inquiries/:id', auth, async (req, res) => {
  await execute('DELETE FROM inquiries WHERE id=?', [req.params.id])
  res.status(204).end()
})

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, 'uploads'),
    filename: (_req, file, callback) => {
      const safe = file.originalname.replace(/[^a-z0-9._-]/gi, '-')
      callback(null, `${Date.now()}-${safe}`)
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => callback(null, /^image\/(png|jpeg|webp|gif)$/.test(file.mimetype)),
})

app.post('/api/admin/media/upload', auth, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'A valid image file is required' })
  res.status(201).json({ url: `/uploads/${req.file.filename}`, name: req.file.originalname })
})

app.get('/api/admin/settings', auth, async (_req, res) => {
  const rows = await many('SELECT `key`, value FROM settings')
  res.json(Object.fromEntries(rows.map((row) => [row.key, row.value])))
})

app.put('/api/admin/settings', auth, async (req, res) => {
  for (const [key, value] of Object.entries(req.body)) {
    await execute(`INSERT INTO settings (\`key\`, value) VALUES (?, ?)
      ON DUPLICATE KEY UPDATE value=VALUES(value)`, [key, String(value ?? '')])
  }
  res.json(req.body)
})

app.use((error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ error: 'Server error' })
})

initializeDatabase()
  .then(() => app.listen(port, () => console.log(`Travel API running on http://localhost:${port}`)))
  .catch((error) => {
    console.error('Could not start the API. Check that XAMPP MySQL is running and DB_* values in .env are correct.', error)
    process.exitCode = 1
  })
