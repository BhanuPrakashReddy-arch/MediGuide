import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-width footer-main">
        <div className="footer-brand-block"><Link className="brand footer-brand" to="/"><span className="brand-mark"><span>+</span></span><span>Medi<span className="brand-accent">Guide</span></span></Link><p>Clearer health information.<br />A more confident next step.</p></div>
        <div className="footer-links"><Link to="/analyze">Symptom check-in</Link><Link to="/hospitals">Find a hospital</Link><Link to="/doctors">Find a doctor</Link><Link to="/medicines">Medicine guide</Link></div>
        <div className="footer-disclaimer"><span className="disclaimer-mark">i</span><p>MediGuide provides general educational information, not medical advice or a diagnosis. For urgent symptoms, contact your local emergency service.</p></div>
      </div>
      <div className="page-width footer-bottom"><span>© 2026 MediGuide</span><span>Made for better-informed care decisions</span></div>
    </footer>
  )
}