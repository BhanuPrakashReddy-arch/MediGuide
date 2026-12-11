import { useNavigate } from 'react-router-dom'

export default function SymptomCard({ symptom }) {
  const navigate = useNavigate()
  function selectSymptom() {
    sessionStorage.setItem('mediguide-symptom', symptom.label)
    navigate('/analyze')
  }
  return (
    <button className="symptom-card" onClick={selectSymptom}>
      <span className={`symptom-icon ${symptom.tone}`} aria-hidden="true">{symptom.icon}</span>
      <span className="symptom-name">{symptom.label}</span>
      <span className="symptom-arrow" aria-hidden="true">↗</span>
    </button>
  )
}