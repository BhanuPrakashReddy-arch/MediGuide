export default function MedicineCard({ medicine }) {
  const sideEffects = Array.isArray(medicine.sideEffects) ? medicine.sideEffects.join(' ') : medicine.sideEffects
  const warnings = Array.isArray(medicine.warnings) ? medicine.warnings.join(' ') : medicine.warnings
  return (
    <article className="medicine-card">
      <div className={`medicine-symbol ${medicine.color}`} aria-hidden="true">✚</div>
      <div className="medicine-heading"><span className="medicine-category">{medicine.category}</span><h3>{medicine.name}</h3></div>
      <div className="medicine-details">
        <div><h4>Common uses</h4><p>{medicine.uses}</p></div>
        <div><h4>Possible side effects</h4><p>{sideEffects}</p></div>
        <div className="medicine-warning"><h4>Important to know</h4><p>{warnings}</p></div>
      </div>
    </article>
  )
}