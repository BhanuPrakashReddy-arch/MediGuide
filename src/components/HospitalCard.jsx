import { Link } from 'react-router-dom'

export default function HospitalCard({ hospital }) {
  const directionsUrl = hospital.directionsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hospital.name + ' ' + hospital.address)}`
  return (
    <article className="hospital-card">
      <div className="hospital-image-wrap">
        {hospital.image && <img src={hospital.image} alt={`${hospital.name} building`} loading="lazy" />}
        <span className={`open-badge${hospital.open24Hours || hospital.status?.includes('24') ? ' open-badge-always' : ''}`}><i />{hospital.open24Hours ? 'Open 24 hours' : hospital.status || (hospital.openNow ? 'Open now' : 'Hours vary')}</span>
      </div>
      <div className="hospital-content">
        <div className="card-meta"><span className="distance">⌖ {hospital.distance} away</span><span className="rating">★ {hospital.rating}</span></div>
        <h3>{hospital.name}</h3>
        <p className="address-line">{hospital.address}</p>
        <div className="department-list">{hospital.departments.map((department) => <span key={department}>{department}</span>)}</div>
        <div className="hospital-card-footer"><span className={hospital.emergency ? 'emergency-available' : 'emergency-unavailable'}>{hospital.emergency ? 'Emergency care' : 'Outpatient care'}</span><a className="text-link" href={directionsUrl} target="_blank" rel="noreferrer">Directions <span aria-hidden="true">↗</span></a></div>
        <div className="hospital-contact-line">{hospital.ownershipType && <span>{hospital.ownershipType}</span>}{hospital.phone && <a href={`tel:${hospital.phone}`}>{hospital.phone}</a>}</div>
      </div>
    </article>
  )
}