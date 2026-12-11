import { useEffect, useMemo, useState } from 'react'
import HospitalCard from '../components/HospitalCard.jsx'
import { hospitals as sampleHospitals } from '../data/hospitals.js'
import { apiRequest } from '../services/api.js'

export default function Hospitals() {
  const [hospitals, setHospitals] = useState(sampleHospitals)
  const [search, setSearch] = useState('')
  const [emergencyOnly, setEmergencyOnly] = useState(false)
  const [openNowOnly, setOpenNowOnly] = useState(false)
  const [ownershipType, setOwnershipType] = useState('All ownership')
  const [dataSource, setDataSource] = useState('sample')
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    apiRequest('/hospitals', { signal: controller.signal })
      .then((response) => {
        if (!response.hospitals?.length) return
        setHospitals(response.hospitals.map((hospital) => {
          const sample = sampleHospitals.find((entry) => entry.name === hospital.name)
          return {
            ...sample,
            ...hospital,
            id: hospital._id || hospital.id || hospital.name,
            image: hospital.image || sample?.image || '',
            distance: hospital.distance || (hospital.distanceMeters ? `${(hospital.distanceMeters / 1000).toFixed(1)} km` : sample?.distance || 'Nearby'),
            status: hospital.open24Hours ? 'Open 24 hours' : hospital.openNow ? 'Open now' : 'Hours vary',
            departments: hospital.departments || [],
            emergency: Boolean(hospital.emergency),
          }
        }))
        setDataSource(response.source || 'api')
        setLoadError('')
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError('Showing the sample directory because hospital data could not be reached.')
      })
    return () => controller.abort()
  }, [])

  const visibleHospitals = useMemo(() => hospitals.filter((hospital) => (
    hospital.name.toLowerCase().includes(search.trim().toLowerCase()) &&
    (!emergencyOnly || hospital.emergency) &&
    (!openNowOnly || hospital.openNow || hospital.open24Hours) &&
    (ownershipType === 'All ownership' || (hospital.ownershipType || 'Other') === ownershipType)
  )), [emergencyOnly, hospitals, openNowOnly, ownershipType, search])

  return (
    <div className="page-width directory-page">
      <div className="directory-heading"><div><div className="eyebrow eyebrow-small">LOCAL CARE, MADE EASIER</div><h1>Hospitals near you</h1><p>Explore nearby facilities, emergency services and departments.</p></div><div className="location-chip"><span aria-hidden="true">⌖</span> Central District <span aria-hidden="true">⌄</span></div></div>
      <label className="hospital-search"><span aria-hidden="true">⌕</span><span className="sr-only">Search hospitals by name</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search hospital name" /></label>
      <div className="directory-toolbar hospital-toolbar"><span>{visibleHospitals.length} facilities <span className="toolbar-muted">near Central District · {dataSource}</span></span><div className="hospital-filters"><label className="select-label" htmlFor="hospital-ownership">Ownership <select id="hospital-ownership" value={ownershipType} onChange={(event) => setOwnershipType(event.target.value)}><option>All ownership</option><option>Government</option><option>Private</option><option>Other</option></select></label><label className="toggle-control"><input type="checkbox" checked={emergencyOnly} onChange={(event) => setEmergencyOnly(event.target.checked)} /><span className="toggle-track" /><span>Emergency</span></label><label className="toggle-control"><input type="checkbox" checked={openNowOnly} onChange={(event) => setOpenNowOnly(event.target.checked)} /><span className="toggle-track" /><span>Open now</span></label></div></div>
      {loadError && <p className="directory-load-note">{loadError}</p>}
      {visibleHospitals.length ? <div className="hospital-grid">{visibleHospitals.map((hospital) => <HospitalCard key={hospital.id} hospital={hospital} />)}</div> : <p className="empty-state">No hospitals match this filter.</p>}
      <div className="directory-note"><span className="disclaimer-mark">i</span>Distances and availability are illustrative. Call a facility directly to confirm current services.</div>
    </div>
  )
}