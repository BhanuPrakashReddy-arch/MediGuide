import { ApiError } from '../middleware/errorHandler.js'

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter'

function distanceInMeters(from, to) {
  const radians = (degrees) => degrees * Math.PI / 180
  const latitudeDelta = radians(to.latitude - from.latitude)
  const longitudeDelta = radians(to.longitude - from.longitude)
  const value = Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(longitudeDelta / 2) ** 2
  return Math.round(6371000 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value)))
}

function getCategory(tags) {
  if (tags.amenity === 'pharmacy' || tags.healthcare === 'pharmacy') return 'pharmacy'
  if (tags.amenity === 'hospital' || tags.healthcare === 'hospital') return 'hospital'
  if (tags.amenity === 'clinic' || tags.healthcare === 'clinic') return 'clinic'
  return null
}

function getAddress(tags) {
  const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ')
  const parts = [street, tags['addr:suburb'], tags['addr:city'], tags['addr:postcode']].filter(Boolean)
  return tags['addr:full'] || parts.join(', ') || 'Address not listed'
}

export async function searchNearbyCare({ latitude, longitude, radius }) {
  const query = [
    '[out:json][timeout:10];',
    '(',
    `nwr(around:${radius},${latitude},${longitude})["amenity"~"^(clinic|hospital|pharmacy)$"];`,
    `nwr(around:${radius},${latitude},${longitude})["healthcare"~"^(clinic|hospital|pharmacy)$"];`,
    ');',
    'out center tags;',
  ].join('')

  let response
  try {
    response = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'MediGuide/1.0 nearby-care directory',
      },
      body: new URLSearchParams({ data: query }),
      signal: AbortSignal.timeout(12000),
    })
  } catch {
    throw new ApiError(502, 'Nearby listings are temporarily unavailable. Please try again.')
  }

  if (!response.ok) throw new ApiError(502, 'OpenStreetMap could not return nearby listings. Please try again.')

  let result
  try {
    result = await response.json()
  } catch {
    throw new ApiError(502, 'The nearby listings response was not valid. Please try again.')
  }
  if (!Array.isArray(result.elements)) throw new ApiError(502, 'The nearby listings response was incomplete. Please try again.')

  const seen = new Set()
  return result.elements.flatMap((element) => {
    const tags = element.tags || {}
    const category = getCategory(tags)
    const point = element.lat !== undefined && element.lon !== undefined
      ? { latitude: element.lat, longitude: element.lon }
      : element.center
        ? { latitude: element.center.lat, longitude: element.center.lon }
        : null
    const key = `${element.type}/${element.id}`
    if (!category || !point || seen.has(key)) return []
    seen.add(key)

    return [{
      id: key,
      category,
      name: tags.name || tags['name:en'] || (category === 'pharmacy' ? 'Medical shop' : category === 'clinic' ? 'Clinic' : 'Hospital'),
      address: getAddress(tags),
      phone: tags.phone || tags['contact:phone'] || '',
      openingHours: tags.opening_hours || '',
      latitude: point.latitude,
      longitude: point.longitude,
      distanceMeters: distanceInMeters({ latitude, longitude }, point),
      directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${point.latitude},${point.longitude}`,
    }]
  })
}
