import { Link } from 'react-router-dom'
import Hero from '../components/Hero.jsx'
import SymptomCard from '../components/SymptomCard.jsx'
import HospitalCard from '../components/HospitalCard.jsx'
import { hospitals } from '../data/hospitals.js'

const symptoms = [
  { label: 'Fever', icon: '🌡️', tone: 'tone-coral' },
  { label: 'Headache', icon: '🤕', tone: 'tone-yellow' },
  { label: 'Cold & cough', icon: '🤧', tone: 'tone-blue' },
  { label: 'Chest discomfort', icon: '♡', tone: 'tone-pink' },
  { label: 'Stomach pain', icon: '◉', tone: 'tone-green' },
  { label: 'Back pain', icon: '↝', tone: 'tone-lilac' },
  { label: 'Skin allergy', icon: '✳', tone: 'tone-peach' },
]

export default function Home() {
  return (
    <>
      <Hero />
      <section className="symptoms-section page-width section-space">
        <div className="section-heading-row"><div><div className="eyebrow eyebrow-small">START WITH WHAT YOU FEEL</div><h2>What’s bothering you?</h2><p>Choose a common concern to begin a guided check-in.</p></div><Link className="text-link section-heading-link" to="/analyze">Describe something else <span aria-hidden="true">→</span></Link></div>
        <div className="symptom-grid">{symptoms.map((symptom) => <SymptomCard key={symptom.label} symptom={symptom} />)}</div>
      </section>
      <section className="care-band"><div className="page-width care-band-inner"><div><div className="eyebrow eyebrow-small">THE RIGHT NEXT STEP</div><h2>Clarity, without the guesswork.</h2><p>Understand when a symptom may need attention, then connect with local care and trusted information.</p></div><div className="care-steps"><div><span>01</span><strong>Talk it through</strong><small>Answer a few simple questions</small></div><div><span>02</span><strong>Get perspective</strong><small>See educational guidance</small></div><div><span>03</span><strong>Find support</strong><small>Explore care near you</small></div></div></div></section>
      <section className="page-width section-space nearby-preview"><div className="section-heading-row"><div><div className="eyebrow eyebrow-small">CARE CLOSE TO HOME</div><h2>Nearby hospitals</h2><p>Explore local facilities and the services they offer.</p></div><Link className="text-link section-heading-link" to="/hospitals">View all hospitals <span aria-hidden="true">→</span></Link></div><div className="hospital-grid hospital-grid-preview">{hospitals.slice(0, 2).map((hospital) => <HospitalCard key={hospital.id} hospital={hospital} />)}</div></section>
      <section className="disclaimer-strip page-width"><span className="disclaimer-mark">i</span><p><strong>A helpful guide, not a doctor.</strong> MediGuide offers educational information only and cannot diagnose or replace advice from a qualified health professional.</p><Link to="/emergency">Need urgent help? <span aria-hidden="true">→</span></Link></section>
    </>
  )
}