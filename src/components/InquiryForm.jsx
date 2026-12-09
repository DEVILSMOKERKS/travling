import { useState } from 'react'
import Button from './Button.jsx'
import { CheckCircleIcon, WhatsAppIcon } from './Icons.jsx'
import { buildWhatsAppUrl } from '../config/siteConfig.js'
import { useTravel } from '../context/travelStore.js'
import { trackLeadClick } from '../utils/leadTracker.js'

const TRIP_ADDONS = [
  { id: 'gear', label: 'Alpine Gear Rental Kit', price: 1200 },
  { id: 'transfer', label: 'Hub Pickup & Drop Transfer', price: 1800 },
  { id: 'offload', label: 'Backpack Offloading', price: 1500 },
]

export default function InquiryForm({
  trek,
  treks = [],
  selectedBatchId = '',
  heading = 'Plan this trek',
  showTrekSelect = false,
}) {
  const { addTripRequest } = useTravel()
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    trekId: trek?.id ? String(trek.id) : '',
    batchId: '',
    travelDate: '',
    travelers: 2,
    pickup: trek?.starting_point || '',
    message: '',
  })
  const [selectedAddons, setSelectedAddons] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState({ type: '', text: '', receiptId: '' })

  const activeTrekId = trek?.id ? String(trek.id) : form.trekId
  const activeBatchId = form.batchId || (selectedBatchId ? String(selectedBatchId) : '')
  const activeTrek = trek || treks.find((t) => String(t.id) === String(activeTrekId)) || null
  const groupCount = Math.max(1, Math.min(40, Number(form.travelers) || 1))

  const selectedBatch = activeTrek?.batches?.find((b) => String(b.id) === String(activeBatchId)) || null
  const chosenAddonObjects = TRIP_ADDONS.filter((a) => selectedAddons.includes(a.id))
  const unitPrice = activeTrek?.price && activeTrek?.price_mode !== 'on_request' ? Number(activeTrek.price) : 0
  const addonsPerPerson = chosenAddonObjects.reduce((sum, item) => sum + item.price, 0)
  const subtotal = (unitPrice + addonsPerPerson) * groupCount
  const gstPercent = Number(activeTrek?.gst_percent ?? 5)
  const gstAmount = unitPrice > 0 ? Math.round((subtotal * gstPercent) / 100) : 0
  const estimatedTotal = unitPrice > 0 ? subtotal + gstAmount : 0

  const toggleAddon = (id) => {
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const whatsappText = [
    `Hi Himalayan Trails!`,
    `Name: ${form.name || 'Trekker'}`,
    form.phone ? `Phone: ${form.phone}` : '',
    activeTrek ? `Trek: ${activeTrek.name}` : '',
    selectedBatch ? `Batch: ${selectedBatch.departure_date}` : (form.travelDate ? `Preferred Date: ${form.travelDate}` : ''),
    `Group Size: ${groupCount}`,
    chosenAddonObjects.length ? `Add-ons: ${chosenAddonObjects.map((a) => a.label).join(', ')}` : '',
    estimatedTotal > 0 ? `Estimated Total (incl. ${gstPercent}% GST): ₹${estimatedTotal.toLocaleString('en-IN')}` : '',
    form.message ? `Notes: ${form.message}` : '',
  ].filter(Boolean).join('\n')

  async function submit(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.phone.trim()) {
      setStatus({ type: 'error', text: 'Please enter your full name and phone number.', receiptId: '' })
      return
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.', receiptId: '' })
      return
    }

    setSubmitting(true)
    setStatus({ type: '', text: '', receiptId: '' })

    const noteParts = [
      selectedBatch ? `Batch: ${selectedBatch.departure_date}` : '',
      form.travelDate ? `Preferred travel date: ${form.travelDate}` : '',
      chosenAddonObjects.length ? `Add-ons: ${chosenAddonObjects.map((a) => a.label).join(', ')}` : '',
      estimatedTotal > 0 ? `Est. Total: ₹${estimatedTotal.toLocaleString('en-IN')}` : '',
      form.message.trim(),
    ].filter(Boolean)

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      trekId: activeTrek?.id && Number(activeTrek.id) > 0 ? Number(activeTrek.id) : null,
      trekName: activeTrek?.name || 'General / Custom',
      batchId: activeBatchId ? Number(activeBatchId) : null,
      travelers: groupCount,
      pickup: form.pickup.trim(),
      estimatedTotal: estimatedTotal || '',
      source: trek ? `Trek Detail (${trek.name})` : 'Contact / Enquiry Page',
      page: typeof window !== 'undefined' ? window.location.pathname : '/',
      message: noteParts.join(' | '),
    }

    const requestSummary = {
      trekName: activeTrek?.name || 'Custom Himalayan Trip',
      travelers: groupCount,
      travelDate: selectedBatch?.departure_date || form.travelDate || 'Flexible',
      addons: chosenAddonObjects.map((a) => a.label),
      estimatedTotal: estimatedTotal || null,
    }

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const contentType = response.headers.get('content-type') || ''
      if (!response.ok || !contentType.includes('application/json')) {
        throw new Error('API_UNAVAILABLE')
      }
      const savedData = await response.json()
      const receipt = addTripRequest({
        ...requestSummary,
        id: savedData?.inquiryNo || undefined,
        mode: 'api',
      })
      setStatus({
        type: 'success',
        receiptId: receipt.id,
        text: `Confirmed! Request ${receipt.id} received. Our mountain desk will reach out within 2 hours.`,
      })
      setForm({
        name: '',
        phone: '',
        email: '',
        trekId: trek?.id ? String(trek.id) : '',
        batchId: '',
        travelDate: '',
        travelers: 2,
        pickup: trek?.starting_point || '',
        message: '',
      })
      setSelectedAddons([])
    } catch {
      const receipt = addTripRequest({
        ...requestSummary,
        mode: 'whatsapp',
      })
      const url = buildWhatsAppUrl(whatsappText)
      window.open(url, '_blank', 'noopener,noreferrer')
      setStatus({
        type: 'success',
        receiptId: receipt.id,
        text: `Saved request ${receipt.id} to My Trips & opened WhatsApp with your full itinerary estimate!`,
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="inquiry-form" onSubmit={submit} noValidate>
      <h3>{heading}</h3>
      <p>Pick your dates, optional gear add-ons, and get an instant cost estimate.</p>

      <div className="form-grid">
        <label>
          Full name *
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Aarav Sharma"
            autoComplete="name"
          />
        </label>
        <label>
          Phone / WhatsApp *
          <input
            required
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98XXXXXXXX"
            autoComplete="tel"
          />
        </label>
        <label>
          Email address
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>
        <label>
          Travellers
          <div className="traveler-stepper">
            <button
              type="button"
              aria-label="Decrease travellers"
              onClick={() => setForm({ ...form, travelers: Math.max(1, groupCount - 1) })}
            >
              −
            </button>
            <input
              type="number"
              min="1"
              max="40"
              value={form.travelers}
              onChange={(e) => setForm({ ...form, travelers: e.target.value })}
            />
            <button
              type="button"
              aria-label="Increase travellers"
              onClick={() => setForm({ ...form, travelers: Math.min(40, groupCount + 1) })}
            >
              +
            </button>
          </div>
        </label>

        {showTrekSelect && treks.length > 0 && (
          <label>
            Select trek
            <select
              value={activeTrekId}
              onChange={(e) => setForm({ ...form, trekId: e.target.value, batchId: '' })}
            >
              <option value="">Not decided / Help me choose</option>
              {treks.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.days}D)
                </option>
              ))}
            </select>
          </label>
        )}

        {activeTrek?.batches?.length > 0 ? (
          <label>
            Preferred departure batch
            <select value={activeBatchId} onChange={(e) => setForm({ ...form, batchId: e.target.value })}>
              <option value="">Choose a batch date</option>
              {activeTrek.batches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.departure_date} ({batch.status})
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label>
            Preferred travel date
            <input
              type="date"
              value={form.travelDate}
              onChange={(e) => setForm({ ...form, travelDate: e.target.value })}
            />
          </label>
        )}

        <label>
          Pickup / starting city
          <input
            value={form.pickup}
            onChange={(e) => setForm({ ...form, pickup: e.target.value })}
            placeholder="Rishikesh / Dehradun / Manali"
          />
        </label>
      </div>

      {unitPrice > 0 && (
        <div className="trip-addons-box">
          <span className="trip-addons-label">Optional trip add-ons (per person)</span>
          <div className="trip-addons-list">
            {TRIP_ADDONS.map((addon) => {
              const checked = selectedAddons.includes(addon.id)
              return (
                <label key={addon.id} className={`trip-addon-chip ${checked ? 'is-checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAddon(addon.id)}
                  />
                  <span>{addon.label}</span>
                  <strong>+₹{addon.price.toLocaleString('en-IN')}</strong>
                </label>
              )
            })}
          </div>

          <div className="trip-cost-summary">
            <div className="trip-cost-row">
              <span>Base package (₹{unitPrice.toLocaleString('en-IN')} × {groupCount})</span>
              <span>₹{(unitPrice * groupCount).toLocaleString('en-IN')}</span>
            </div>
            {addonsPerPerson > 0 && (
              <div className="trip-cost-row">
                <span>Add-ons (₹{addonsPerPerson.toLocaleString('en-IN')} × {groupCount})</span>
                <span>₹{(addonsPerPerson * groupCount).toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="trip-cost-row">
              <span>GST ({gstPercent}%)</span>
              <span>₹{gstAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="trip-cost-total">
              <span>Estimated Total</span>
              <strong>₹{estimatedTotal.toLocaleString('en-IN')}</strong>
            </div>
          </div>
        </div>
      )}

      <label>
        Questions or special requests
        <textarea
          rows="2"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Fitness questions, dietary preference, or custom dates..."
        />
      </label>

      <div className="inquiry-form-actions">
        <Button variant="primary" size="md" type="submit" disabled={submitting}>
          {submitting ? 'Confirming...' : 'Request Booking'}
        </Button>
        <Button
          variant="whatsapp"
          size="md"
          href={buildWhatsAppUrl(whatsappText)}
          target="_blank"
          rel="noreferrer"
          onClick={() =>
            trackLeadClick({
              action: 'whatsapp_click',
              source: 'Inquiry Form WhatsApp Button',
              trekName: activeTrek?.name || 'General / Custom',
              name: form.name.trim(),
              phone: form.phone.trim(),
              email: form.email.trim(),
              message: whatsappText,
            })
          }
        >
          <WhatsAppIcon className="icon-sm" />
          <span>WhatsApp</span>
        </Button>
      </div>

      {status.text && (
        <div className={`form-status ${status.type === 'error' ? 'is-error' : 'is-success'}`} role="status" aria-live="polite">
          {status.type === 'success' && <CheckCircleIcon className="icon-sm" />}
          <span>{status.text}</span>
        </div>
      )}
    </form>
  )
}
