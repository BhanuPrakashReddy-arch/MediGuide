import { useState } from 'react'
import DoctorCard from '../components/DoctorCard.jsx'
import { doctors } from '../data/doctors.js'

export default function Doctors() {
  const [specialty, setSpecialty] = useState('All specialties')
  const specialties = ['All specialties', ...new Set(doctors.map((doctor) => doctor.specialty))]
  const visibleDoctors = specialty === 'All specialties' ? doctors : doctors.filter((doctor) => doctor.specialty === specialty)
  return (
    <div className="page-width directory-page">
      <div className="directory-heading"><div><div className="eyebrow eyebrow-small">MEET YOUR CARE TEAM</div><h1>Find a doctor</h1><p>Explore local clinicians and their areas of focus.</p></div><span className="location-chip"><span aria-hidden="true">⌖</span> Central District</span></div>
      <div className="directory-toolbar"><span>{visibleDoctors.length} clinicians <span className="toolbar-muted">available today</span></span><label className="select-label" htmlFor="specialty">Specialty <select id="specialty" value={specialty} onChange={(event) => setSpecialty(event.target.value)}>{specialties.map((item) => <option key={item}>{item}</option>)}</select></label></div>
      <div className="doctor-grid">{visibleDoctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}</div>
      <div className="directory-note"><span className="disclaimer-mark">i</span>Provider profiles and availability are illustrative. Confirm credentials, services and appointments directly with the clinic.</div>
    </div>
  )
}