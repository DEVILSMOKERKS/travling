export function trackLeadClick({
  action = 'click',
  source = 'website',
  trekName = '',
  page = typeof window !== 'undefined' ? window.location.pathname : '/',
  email = '',
  phone = '',
  name = '',
  message = '',
  notifyEmail = true,
} = {}) {
  try {
    const payload = JSON.stringify({
      action,
      source,
      trekName,
      page,
      email,
      phone,
      name,
      message,
      notifyEmail,
    })

    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' })
      if (navigator.sendBeacon('/api/leads/track', blob)) {
        return
      }
    }

    void fetch('/api/leads/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {})
  } catch {
    // Never block user navigation if tracking fails
  }
}
