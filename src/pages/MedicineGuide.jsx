import { useEffect, useMemo, useState } from 'react'
import MedicineCard from '../components/MedicineCard.jsx'
import { medicines } from '../data/medicines.js'
import { diseases as sampleDiseases } from '../data/diseases.js'
import { apiRequest } from '../services/api.js'

function displayList(value) {
  return Array.isArray(value) ? value.join('; ') : value || 'Not listed'
}

export default function MedicineGuide() {
  const [search, setSearch] = useState('')
  const [diseases, setDiseases] = useState(sampleDiseases)
  const [allMedicines, setAllMedicines] = useState(medicines)
  const [selectedDisease, setSelectedDisease] = useState(null)
  const [selectedMedicine, setSelectedMedicine] = useState(null)
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const normalizedSearch = search.trim().toLowerCase()
  const visibleMedicines = allMedicines.filter((medicine) => `${medicine.name} ${medicine.category} ${medicine.uses}`.toLowerCase().includes(normalizedSearch))
  const matchingDiseases = diseases.filter((disease) => `${disease.name} ${disease.description} ${disease.symptoms.join(' ')}`.toLowerCase().includes(normalizedSearch))
  const suggestions = useMemo(() => {
    if (!normalizedSearch) return []
    const medicineSuggestions = allMedicines
      .filter((medicine) => `${medicine.name} ${medicine.category} ${medicine.uses}`.toLowerCase().includes(normalizedSearch))
      .map((medicine) => ({ kind: 'medicine', key: medicine.name, title: medicine.name, detail: medicine.category, value: medicine }))
    const diseaseSuggestions = diseases
      .filter((disease) => `${disease.name} ${disease.description} ${disease.symptoms.join(' ')}`.toLowerCase().includes(normalizedSearch))
      .map((disease) => ({ kind: 'disease', key: disease.slug, title: disease.name, detail: 'Health problem', value: disease }))
    return [...diseaseSuggestions, ...medicineSuggestions].slice(0, 7)
  }, [allMedicines, diseases, normalizedSearch])

  useEffect(() => {
    const controller = new AbortController()
    apiRequest('/diseases', { signal: controller.signal })
      .then((response) => { if (response.diseases?.length) setDiseases(response.diseases) })
      .catch(() => {})
    apiRequest('/medicines', { signal: controller.signal })
      .then((response) => { if (response.medicines?.length) setAllMedicines(response.medicines) })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  function chooseSuggestion(suggestion) {
    setSearch(suggestion.title)
    setSuggestionsOpen(false)
    if (suggestion.kind === 'disease') {
      setSelectedDisease(suggestion.value)
      setSelectedMedicine(null)
    } else {
      setSelectedDisease(null)
      setSelectedMedicine(suggestion.value)
    }
  }

  return (
    <div className="page-width directory-page medicine-page">
      <div className="directory-heading"><div><div className="eyebrow eyebrow-small">UNDERSTAND THE LABEL</div><h1>Medicine guide</h1><p>Plain-language information to help you have a better conversation with a pharmacist or clinician.</p></div><div className="medicine-stamp"><span>✚</span><small>Learn<br />before use</small></div></div>
      <div className="medicine-search-wrap">
        <label className="medicine-search"><span aria-hidden="true">⌕</span><span className="sr-only">Search medicines or health problems</span><input role="combobox" aria-autocomplete="list" aria-expanded={suggestionsOpen && suggestions.length > 0} aria-controls="medicine-suggestions" value={search} onFocus={() => setSuggestionsOpen(true)} onKeyDown={(event) => { if (event.key === 'Escape') setSuggestionsOpen(false); if (event.key === 'Enter' && suggestions[0]) { event.preventDefault(); chooseSuggestion(suggestions[0]) } }} onChange={(event) => { setSearch(event.target.value); setSelectedDisease(null); setSelectedMedicine(null); setSuggestionsOpen(true) }} placeholder="Search medicines or health problems" /></label>
        {suggestionsOpen && suggestions.length > 0 && <div className="medicine-suggestions" id="medicine-suggestions" role="listbox">{suggestions.map((suggestion) => <button key={`${suggestion.kind}-${suggestion.key}`} type="button" role="option" aria-selected="false" onMouseDown={(event) => event.preventDefault()} onClick={() => chooseSuggestion(suggestion)}><span className={`suggestion-mark ${suggestion.kind === 'disease' ? 'suggestion-disease' : ''}`}>{suggestion.kind === 'disease' ? '✳' : '✚'}</span><span><strong>{suggestion.title}</strong><small>{suggestion.detail}</small></span><span className="suggestion-type">{suggestion.kind === 'disease' ? 'Problem' : 'Medicine'}</span></button>)}</div>}
      </div>
      {selectedDisease && <section className="disease-result" aria-live="polite"><div className="disease-result-heading"><span className="disease-result-mark">✳</span><div><span className="medicine-category">HEALTH PROBLEM</span><h2>{selectedDisease.name}</h2></div></div><p className="disease-description">{selectedDisease.description}</p><div className="disease-result-grid"><div><h3>Common symptoms</h3><div className="disease-tags">{selectedDisease.symptoms.map((symptom) => <span key={symptom}>{symptom}</span>)}</div></div><div><h3>General information</h3><p>{selectedDisease.generalCareInformation || selectedDisease.dosageInformation || 'Follow the product label and consult a pharmacist or clinician for advice suited to you. No individual dosage is provided.'}</p></div></div><div className="disease-medicines"><h3>Related medicine information</h3>{selectedDisease.recommendedMedicines?.length ? selectedDisease.recommendedMedicines.map((medicine) => <article className="disease-medicine-row" key={medicine.name}><div className="disease-medicine-main"><strong>{medicine.name}</strong><span>{medicine.category}</span></div><p><b>Uses:</b> {medicine.uses}</p><p><b>General use:</b> {medicine.generalDosageInformation || 'Follow the product label or a clinician’s instructions; this guide does not provide an individual dose.'}</p><p><b>Side effects:</b> {displayList(medicine.sideEffects)}</p><p><b>Precautions:</b> {displayList(medicine.warnings)}</p><button className="text-link medicine-detail-button" onClick={() => setSelectedMedicine(medicine)}>View Medicine Details <span aria-hidden="true">→</span></button></article>) : <p>No medicine information is linked to this problem. A clinician or pharmacist can advise on suitable care.</p>}</div><div className="disease-precautions"><strong>Precautions</strong><ul>{(selectedDisease.precautions || []).map((precaution) => <li key={precaution}>{precaution}</li>)}</ul><p>Educational information only. This is not a diagnosis or a recommendation to start a medicine.</p></div></section>}
      {selectedMedicine && <section className="selected-medicine-detail" id="selected-medicine"><div className="section-heading-row"><div><div className="eyebrow eyebrow-small">MEDICINE DETAILS</div><h2>{selectedMedicine.name}</h2></div><button className="reset-button" onClick={() => setSelectedMedicine(null)}>Close</button></div><MedicineCard medicine={{ ...selectedMedicine, sideEffects: displayList(selectedMedicine.sideEffects), warnings: displayList(selectedMedicine.warnings), color: selectedMedicine.color || 'blue' }} /></section>}
      <div className="medicine-grid">{visibleMedicines.map((medicine) => <MedicineCard key={medicine.id || medicine.name} medicine={medicine} />)}</div>
      {search && !visibleMedicines.length && !matchingDiseases.length && !selectedDisease && <p className="empty-state">No medicines found for “{search}”. Try another medicine or health problem.</p>}
      <div className="medicine-safety"><span className="safety-symbol">!</span><div><strong>Information only, never a prescription.</strong><p>This guide is not a substitute for professional advice. Medicines can affect people differently. Always read the product label and ask a pharmacist or clinician before starting, stopping or changing a medicine.</p></div></div>
    </div>
  )
}