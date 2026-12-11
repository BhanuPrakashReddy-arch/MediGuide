import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function SearchBar({ compact = false }) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  function submit(event) {
    event.preventDefault()
    const description = query.trim()
    if (!description) return
    sessionStorage.setItem('mediguide-symptom', description)
    navigate('/analyze')
  }

  return (
    <form className={`symptom-search${compact ? ' symptom-search-compact' : ''}`} onSubmit={submit}>
      <span className="search-icon" aria-hidden="true">⌕</span>
      <label className="sr-only" htmlFor={compact ? 'symptom-compact' : 'symptom-home'}>Describe your symptoms</label>
      <input id={compact ? 'symptom-compact' : 'symptom-home'} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Describe your symptoms..." />
      <button className="button button-primary search-submit" type="submit"><span>Start check-in</span><span aria-hidden="true">→</span></button>
    </form>
  )
}