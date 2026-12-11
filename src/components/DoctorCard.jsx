export default function DoctorCard({ doctor }) {
  return (
    <article className="doctor-card">
      <div className="doctor-photo"><img src={doctor.image} alt={doctor.name} loading="lazy" /><span className="available-badge"><i /> Available today</span></div>
      <div className="doctor-content">
        <div className="card-meta"><span className="specialty-label">{doctor.specialty}</span><span className="rating">★ {doctor.rating}</span></div>
        <h3>{doctor.name}</h3>
        <p>{doctor.experience}</p>
        <div className="doctor-hospital">⌖ {doctor.hospital}</div>
        <div className="appointment-line"><span>Next available</span><strong>{doctor.available}</strong></div>
      </div>
    </article>
  )
}