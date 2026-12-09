import { useCallback, useEffect, useState } from 'react'
import { TravelContext } from './travelStore.js'

const SAVED_KEY = 'ht_saved_treks'
const REQUESTS_KEY = 'ht_trip_requests'

function readStoredArray(key) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function TravelProvider({ children }) {
  const [savedSlugs, setSavedSlugs] = useState(() => readStoredArray(SAVED_KEY))
  const [tripRequests, setTripRequests] = useState(() => readStoredArray(REQUESTS_KEY))
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedSlugs))
    } catch {
      // Ignore storage quota issues
    }
  }, [savedSlugs])

  useEffect(() => {
    try {
      localStorage.setItem(REQUESTS_KEY, JSON.stringify(tripRequests))
    } catch {
      // Ignore storage quota issues
    }
  }, [tripRequests])

  const isSaved = useCallback((slug) => savedSlugs.includes(slug), [savedSlugs])

  const toggleSaved = useCallback((slug) => {
    if (!slug) return
    setSavedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [slug, ...prev]
    )
  }, [])

  const addTripRequest = useCallback((entry) => {
    const item = {
      id: entry.id || `HT-${Date.now().toString().slice(-6)}`,
      createdAt: entry.createdAt || new Date().toISOString(),
      ...entry,
    }
    setTripRequests((prev) => [item, ...prev].slice(0, 12))
    return item
  }, [])

  const clearTripRequests = useCallback(() => {
    setTripRequests([])
  }, [])

  return (
    <TravelContext.Provider
      value={{
        savedSlugs,
        tripRequests,
        drawerOpen,
        setDrawerOpen,
        isSaved,
        toggleSaved,
        addTripRequest,
        clearTripRequests,
      }}
    >
      {children}
    </TravelContext.Provider>
  )
}
