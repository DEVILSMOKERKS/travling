import { createContext, useContext } from 'react'

export const TravelContext = createContext({
  savedSlugs: [],
  tripRequests: [],
  drawerOpen: false,
  setDrawerOpen: () => {},
  isSaved: () => false,
  toggleSaved: () => {},
  addTripRequest: () => {},
  clearTripRequests: () => {},
})

export function useTravel() {
  return useContext(TravelContext)
}
