import { Link } from 'react-router-dom'
import HospitalCard from '../components/HospitalCard.jsx'
import { hospitals } from '../data/hospitals.js'

const tips = [
  'Call your local emergency number for severe or rapidly worsening symptoms.',
  'Tell the dispatcher your location, what happened and whether the person is conscious and breathing.',
  'Do not drive yourself if you may be seriously unwell. Ask someone nearby to stay with you.',
]

export default function Emergency() {
  return (
    <div className="page-width emergency-page">
      <section className="emergency-hero"><div className="emergency-pulse" aria-hidden="true">!</div><div className="emergency-copy"><div className="eyebrow emergency-eyebrow">URGENT HELP</div><h1>If it feels like an emergency, act now.</h1><p>MediGuide cannot respond to emergencies. Call your local emergency service immediately if someone may be in danger.</p></div><div className="emergency-call-actions"><a className="emergency-number" href="tel:112"><span>Emergency services</span><strong>112</strong><small>Tap to call</small></a><a className="emergency-number emergency-number-alt" href="tel:108"><span>Ambulance</span><strong>108</strong><small>Tap to call</small></a></div></section>
      <section className="emergency-tips"><div className="section-heading-row"><div><div className="eyebrow eyebrow-small">WHILE HELP IS ON THE WAY</div><h2>Stay safe. Share clear details.</h2></div><Link className="text-link" to="/hospitals">Find nearby care <span aria-hidden="true">→</span></Link></div><div className="tips-grid">{tips.map((tip, index) => <article className="tip-item" key={tip}><span>0{index + 1}</span><p>{tip}</p></article>)}</div></section>
      <section className="emergency-hospitals"><div className="section-heading-row"><div><div className="eyebrow eyebrow-small">LOCAL FACILITIES</div><h2>Nearby emergency care</h2><p>Call ahead when possible to confirm services and availability.</p></div></div><div className="hospital-grid">{hospitals.filter((hospital) => hospital.emergency).map((hospital) => <HospitalCard key={hospital.id} hospital={hospital} />)}</div></section>
      <p className="emergency-disclaimer">Emergency numbers vary by country and region. If 112 or 108 does not work where you are, contact the local emergency number.</p>
    </div>
  )
}