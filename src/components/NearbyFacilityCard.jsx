function formatDistance(distanceMeters) {
  if (!Number.isFinite(distanceMeters)) return 'Distance unavailable'
  return distanceMeters < 1000 ? `${distanceMeters} m away` : `${(distanceMeters / 1000).toFixed(1)} km away`
}

export default function NearbyFacilityCard({ facility }) {
  const isPharmacy = facility.category === 'pharmacy'
  const isClinic = facility.category === 'clinic'
  const typeLabel = isPharmacy ? 'Medical shop' : isClinic ? 'Clinic' : 'Hospital'
  const icon = isPharmacy ? 'Rx' : isClinic ? 'C' : 'H'

  return (
    <article className="nearby-facility-card">
      <div className={`nearby-facility-icon${isPharmacy ? ' nearby-facility-icon-pharmacy' : isClinic ? ' nearby-facility-icon-clinic' : ''}`} aria-hidden="true">
        {icon}
      </div>
      <div className="nearby-facility-content">
        <div className="nearby-facility-meta">
          <span>{typeLabel}</span>
          <span>{formatDistance(facility.distanceMeters)}</span>
        </div>
        <h2>{facility.name}</h2>
        <p>{facility.address}</p>
        {facility.openingHours && <p className="nearby-facility-hours">Hours: {facility.openingHours}</p>}
        <div className="nearby-facility-actions">
          {facility.phone && <a href={`tel:${facility.phone}`}>Call {facility.phone}</a>}
          <a href={facility.directionsUrl} target="_blank" rel="noreferrer">Directions <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </article>
  )
}
