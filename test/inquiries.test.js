import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import net from 'node:net'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'
import test from 'node:test'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))
const databaseConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
}

async function stopServer(child) {
  if (child.exitCode !== null || child.signalCode !== null) return

  const gracefulExit = once(child, 'exit')
  child.kill()
  const graceful = await Promise.race([gracefulExit.then(() => true), delay(1000).then(() => false)])
  if (graceful || child.exitCode !== null || child.signalCode !== null) return

  const forcedExit = once(child, 'exit')
  child.kill('SIGKILL')
  const forced = await Promise.race([forcedExit.then(() => true), delay(3000).then(() => false)])
  if (!forced && child.exitCode === null && child.signalCode === null) {
    throw new Error('Backend test process did not stop')
  }
}

async function findAvailablePort() {
  const server = net.createServer()
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const { port } = server.address()
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  return port
}

async function waitForServer(url, child) {
  const deadline = Date.now() + 12000
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`Backend exited with code ${child.exitCode}`)
    try {
      const response = await fetch(`${url}/api/treks`, { signal: AbortSignal.timeout(1500) })
      if (response.ok) return
    } catch {
      await delay(100)
    }
  }
  throw new Error('Backend did not start in time')
}

test('inquiries validate and persist in XAMPP MySQL', {
  timeout: 30000,
  skip: process.env.MYSQL_TEST_DB !== '1',
}, async (t) => {
  const databaseName = `himalayan_trails_test_${process.pid}_${Date.now()}`
  const port = await findAvailablePort()
  const url = `http://127.0.0.1:${port}`
  const child = spawn(process.execPath, ['--env-file-if-exists=.env', 'server.js'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      DB_NAME: databaseName,
      JWT_SECRET: 'test-only-secret',
      PORT: String(port),
    },
    stdio: 'ignore',
  })

  t.after(async () => {
    await stopServer(child)
    const bootstrap = await mysql.createConnection(databaseConfig)
    try {
      await bootstrap.query(`DROP DATABASE IF EXISTS \`${databaseName}\``)
    } finally {
      await bootstrap.end()
    }
  })

  await waitForServer(url, child)

  const loginResponse = await fetch(`${url}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@himalayan.com', password: 'admin123' }),
  })
  assert.equal(loginResponse.status, 200)
  const { token } = await loginResponse.json()
  const adminRequest = (route, method = 'GET', body) => fetch(`${url}/api/admin/${route}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const trekResponse = await adminRequest('treks', 'POST', {
    name: 'Temporary Integration Trek',
    slug: 'temporary-integration-trek',
    destination: 'Test',
    starting_point: 'Test',
  })
  assert.equal(trekResponse.status, 201)
  const createdTrek = await trekResponse.json()
  assert.equal(createdTrek.name, 'Temporary Integration Trek')

  const updateTrekResponse = await adminRequest(`treks/${createdTrek.id}`, 'PUT', {
    name: 'Updated Integration Trek',
    short_description: 'Updated in MySQL',
    featured: true,
  })
  assert.equal(updateTrekResponse.status, 200)
  assert.equal((await updateTrekResponse.json()).name, 'Updated Integration Trek')

  const itineraryResponse = await adminRequest(`treks/${createdTrek.id}/itinerary`, 'POST', {
    day_number: 1,
    title: 'Test day',
  })
  assert.equal(itineraryResponse.status, 201)
  const createdDay = await itineraryResponse.json()
  assert.equal(createdDay.title, 'Test day')
  assert.equal((await adminRequest(`itinerary/${createdDay.id}`, 'DELETE')).status, 204)

  const batchResponse = await adminRequest('batches', 'POST', {
    trek_id: createdTrek.id,
    departure_date: '2027-01-10',
    return_date: '2027-01-11',
    total_seats: 12,
    booked_seats: 2,
  })
  assert.equal(batchResponse.status, 201)
  const createdBatch = await batchResponse.json()
  assert.equal((await adminRequest(`batches/${createdBatch.id}`, 'DELETE')).status, 204)
  assert.equal((await adminRequest(`treks/${createdTrek.id}`, 'DELETE')).status, 204)

  const validResponse = await fetch(`${url}/api/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Contact',
      phone: '+1 555 0100',
      email: 'test@example.test',
      trekId: 1,
      batchId: 1,
      travelers: '2',
      pickup: 'Validation',
      message: 'Temporary integration test',
    }),
  })
  assert.equal(validResponse.status, 201)
  const saved = await validResponse.json()

  for (const invalidPayload of [
    { name: 'Test Contact', phone: '+1 555 0100', email: 'not-an-email' },
    { name: 'Test Contact', phone: '+1 555 0100', trekId: 1, batchId: 999 },
  ]) {
    const response = await fetch(`${url}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invalidPayload),
    })
    assert.equal(response.status, 400)
  }

  await stopServer(child)

  const connection = await mysql.createConnection({ ...databaseConfig, database: databaseName })
  try {
    const [rows] = await connection.execute(`
      SELECT inquiry_no, name, trek_id, batch_id, travelers
      FROM inquiries
      WHERE inquiry_no = ?
    `, [saved.inquiryNo])
    assert.deepEqual(rows[0], {
      inquiry_no: saved.inquiryNo,
      name: 'Test Contact',
      trek_id: 1,
      batch_id: 1,
      travelers: 2,
    })
    const [counts] = await connection.execute("SELECT COUNT(*) AS count FROM inquiries WHERE name = 'Test Contact'")
    assert.equal(Number(counts[0].count), 1)
  } finally {
    await connection.end()
  }
})
