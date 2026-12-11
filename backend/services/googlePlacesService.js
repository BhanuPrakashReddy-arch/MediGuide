import { ApiError } from '../middleware/errorHandler.js'

function distanceInMeters(from, to) {
  const radians = (degrees) => degrees * Math.PI / 180
  const latitudeDelta = radians(to.latitude - from.latitude)
  const longitudeDelta = radians(to.longitude - from.longitude)
  const value = Math.sin(latitudeDelta / 2) ** 2 + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(longitudeDelta / 2) ** 2
  return Math.round(6371000 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value)))
}

export async function searchNearbyHospitals({ latitude, longitude, radius }) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY
  if (!apiKey) return null

  const response = await fetch('https://places.googleapis.com/v1/places:searchNearby', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.nationalPhoneNumber,places.types,places.googleMapsUri,places.currentOpeningHours',
    },
    body: JSON.stringify({
      includedTypes: ['hospital'],
      maxResultCount: 20,
      rankPreference: 'DISTANCE',
      locationRestriction: {
        circle: { center: { latitude, longitude }, radius },
      },
    }),
    signal: AbortSignal.timeout(8000),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new ApiError(502, error.error?.message || 'Google Places could not find nearby hospitals.')
  }

  const result = await response.json()
  return (result.places || []).map((place) => ({
    name: place.displayName?.text || 'Hospital',
    address: place.formattedAddress || '',
    city: '',
    departments: place.types || [],
    specialization: place.types || [],
    emergency: true,
    phone: place.nationalPhoneNumber || '',
    rating: place.rating ?? null,
    latitude: place.location?.latitude ?? null,
    longitude: place.location?.longitude ?? null,
    distanceMeters: place.location ? distanceInMeters({ latitude, longitude }, place.location) : null,
    directionsUrl: place.googleMapsUri || `https://www.google.com/maps/dir/?api=1&destination=${place.location?.latitude},${place.location?.longitude}`,
    openNow: place.currentOpeningHours?.openNow ?? null,
    source: 'google-places',
  }))
}