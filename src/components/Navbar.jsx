import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

const links = [
  ['Home', '/'],
  ['Analyze symptoms', '/analyze'],
  ['Hospitals', '/hospitals'],
  ['Doctors', '/doctors'],
  ['Medicine guide', '/medicines'],
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
      <nav className="navbar page-width" aria-label="Main navigation">
        <Link className="brand" to="/" onClick={closeMenu} aria-label="MediGuide home">
          <span className="brand-mark" aria-hidden="true"><span>+</span></span>
          <span>Medi<span className="brand-accent">Guide</span></span>
        </Link>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
          <span /><span /><span />
        </button>
        <div className={`nav-content${menuOpen ? ' nav-open' : ''}`}>
          <div className="nav-links">
            {links.map(([label, path]) => (
              <NavLink key={path} to={path} end={path === '/'} onClick={closeMenu} className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}>
                {label}
              </NavLink>
            ))}
          </div>
          <Link className="nav-emergency" to="/emergency" onClick={closeMenu}><span aria-hidden="true">+</span> Emergency</Link>
        </div>
      </nav>
    </header>
  )
}