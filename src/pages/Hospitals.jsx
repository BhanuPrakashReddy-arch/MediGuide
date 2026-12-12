import { useEffect, useMemo, useRef, useState } from 'react'
import NearbyFacilityCard from '../components/NearbyFacilityCard.jsx'
import { apiRequest } from '../services/api.js'

const TIRUPATI = { latitude: 13.6288, longitude: 79.4192 }

export default function Hospitals() {
  const [position, setPosition] = useState(TIRUPATI)
  const [locationLabel, setLocationLabel] = useState('Finding your location…')
  const [facilities, setFacilities] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [loading, setLoading] = useState(true)
  const [locationReady, setLocationReady] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [locationError, setLocationError] = useState('')
  const [requestingLocation, setRequestingLocation] = useState(false)
  const locationRequested = useRef(false)

  useEffect(() => {
    if (locationRequested.current) return
    locationRequested.current = true
    useMyLocation()
  }, [])

  useEffect(() => {
    if (!locationReady) return undefined

    const controller = new AbortController()
    const query = new URLSearchParams({
      latitude: String(position.latitude),
      longitude: String(position.longitude),
      radius: '10000',
    })
    setLoading(true)
    apiRequest(`/nearby-care?${query}`, { signal: controller.signal })
      .then((response) => {
        setFacilities(response.facilities || [])
        setLoadError('')
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setFacilities([])
          setLoadError(error.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [locationReady, position])

  const visibleFacilities = useMemo(() => facilities.filter((facility) => (
    (category === 'all' || facility.category === category) &&
    `${facility.name} ${facility.address}`.toLowerCase().includes(search.trim().toLowerCase())
  )), [category, facilities, search])

  function useMyLocation() {
    setLocationError('')
    if (!navigator.geolocation) {
      setLocationError('Location access is not available in this browser. Showing Tirupati.')
      setLocationLabel('Tirupati, Andhra Pradesh')
      setLocationReady(true)
      return
    }

    setRequestingLocation(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ latitude: coords.latitude, longitude: coords.longitude })
        setLocationLabel('Your location')
        setRequestingLocation(false)
        setLocationReady(true)
      },
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? 'Location permission was denied. Showing Tirupati.'
          : error.code === error.TIMEOUT
            ? 'Location request timed out. Showing Tirupati.'
            : 'Could not get your location. Showing Tirupati.'
        setPosition(TIRUPATI)
        setLocationLabel('Tirupati, Andhra Pradesh')
        setLocationError(message)
        setRequestingLocation(false)
        setLocationReady(true)
      },
      { enableHighAccuracy: false, maximumAge: 300000, timeout: 10000 },
    )
  }

  function getMapsSearchUrl(placeType) {
    const query = `${placeType} near ${position.latitude},${position.longitude}`
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
  }

  return (
    <div className="page-width directory-page">
      <div className="directory-heading">
        <div>
          <div className="eyebrow eyebrow-small">LOCAL CARE, MADE EASIER</div>
          <h1>Nearby clinics, hospitals &amp; medical shops</h1>
          <p>Find nearby care using your current location. Tirupati is shown if location access is unavailable.</p>
        </div>
        <div className="nearby-location-actions">
          <div className="location-chip"><span aria-hidden="true">⌖</span> {locationLabel}</div>
          <button className="button button-primary nearby-location-button" type="button" onClick={useMyLocation} disabled={requestingLocation}>
            {requestingLocation ? 'Finding location…' : 'Use my location'}
          </button>
        </div>
      </div>
      <p className="nearby-privacy-note">Your location is used only for this search and is not saved by MediGuide. Results are from OpenStreetMap and may be incomplete.</p>
      {locationError && <p className="nearby-location-error" role="status">{locationError}</p>}
      <label className="hospital-search">
        <span aria-hidden="true">⌕</span>
        <span className="sr-only">Search nearby facilities</span>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search clinics, hospitals or medical shops" />
      </label>
      <div className="nearby-category-tabs" aria-label="Filter nearby care">
        {[
          ['all', 'All nearby'],
          ['clinic', 'Clinics'],
          ['hospital', 'Hospitals'],
          ['pharmacy', 'Medical shops'],
        ].map(([value, label]) => (
          <button key={value} type="button" aria-pressed={category === value} className={category === value ? 'nearby-category-tab nearby-category-tab-active' : 'nearby-category-tab'} onClick={() => setCategory(value)}>
            {label}
          </button>
        ))}
      </div>
      <div className="directory-toolbar hospital-toolbar">
        <span>{loading ? (locationReady ? 'Searching nearby…' : 'Finding your location…') : `${visibleFacilities.length} ${visibleFacilities.length === 1 ? 'place' : 'places'}`} <span className="toolbar-muted">within 10 km of {locationLabel}</span></span>
      </div>
      {loadError && (
        <div className="nearby-fallback" role="alert">
          <p>{loadError} You can still search nearby on Google Maps. Opening a map search shares these coordinates with Google.</p>
          <div>
            <a href={getMapsSearchUrl('clinics')} target="_blank" rel="noreferrer">Clinics <span aria-hidden="true">↗</span></a>
            <a href={getMapsSearchUrl('hospitals')} target="_blank" rel="noreferrer">Hospitals <span aria-hidden="true">↗</span></a>
            <a href={getMapsSearchUrl('pharmacies')} target="_blank" rel="noreferrer">Medical shops <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      )}
      {loading ? <p className="empty-state" aria-live="polite">{locationReady ? 'Finding nearby clinics, hospitals and medical shops…' : 'Requesting your location…'}</p> : visibleFacilities.length ? (
        <div className="nearby-facility-grid">
          {visibleFacilities.map((facility) => <NearbyFacilityCard key={facility.id} facility={facility} />)}
        </div>
      ) : <p className="empty-state">{loadError ? 'Nearby results could not be loaded.' : 'No matching places found. Try another search or location.'}</p>}
      <div className="directory-note"><span className="disclaimer-mark">i</span>Call to confirm services and opening hours.{!loadError && <> Data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>.</>}</div>
    </div>
  )
}