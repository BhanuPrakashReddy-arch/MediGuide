import { Link } from 'react-router-dom'
import SearchBar from './SearchBar.jsx'

export default function Hero() {
  return (
    <section className="hero-section page-width">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-dot" /> A clearer next step for your health</div>
        <h1>Your personal<br /><span>health companion.</span></h1>
        <p className="hero-description">Describe what you’re feeling. Get thoughtful, educational guidance and find the right care when you need it.</p>
        <SearchBar />
        <div className="hero-trust"><span className="trust-check">✓</span> Private by design <i /> Not a diagnosis <i /> Always here to help</div>
      </div>
      <div className="hero-visual">
        <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=90" alt="Doctor speaking with a patient in a bright clinic" />
        <div className="visual-caption"><span className="caption-icon">✳</span><span><strong>Care starts with a conversation</strong><small>Support to help you choose what’s next</small></span></div>
        <div className="visual-number"><span>01</span><small>Understand<br />your symptoms</small></div>
      </div>
    </section>
  )
}