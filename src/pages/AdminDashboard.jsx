import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api.js'

const sections = {
  diseases: {
    label: 'Disease management',
    singular: 'disease',
    fields: [
      { key: 'name', label: 'Disease name', required: true },
      { key: 'description', label: 'Short description', type: 'textarea', required: true },
      { key: 'symptoms', label: 'Symptoms (comma separated)', type: 'list' },
      { key: 'precautions', label: 'Precautions (comma separated)', type: 'list' },
      { key: 'generalCareInformation', label: 'General care information', type: 'textarea' },
      { key: 'medicineNames', label: 'Related medicines (comma separated)', type: 'list' },
    ],
  },
  medicines: {
    label: 'Medicine management',
    singular: 'medicine',
    fields: [
      { key: 'name', label: 'Medicine name', required: true },
      { key: 'category', label: 'Category', required: true },
      { key: 'uses', label: 'Uses', type: 'textarea', required: true },
      { key: 'generalDosageInformation', label: 'General use information (no individual dosage)', type: 'textarea' },
      { key: 'sideEffects', label: 'Side effects (comma separated)', type: 'list' },
      { key: 'warnings', label: 'Warnings (comma separated)', type: 'list' },
    ],
  },
  hospitals: {
    label: 'Hospital management',
    singular: 'hospital',
    fields: [
      { key: 'name', label: 'Hospital name', required: true },
      { key: 'address', label: 'Address', type: 'textarea', required: true },
      { key: 'city', label: 'City / area', required: true },
      { key: 'phone', label: 'Phone number', type: 'tel' },
      { key: 'latitude', label: 'Latitude', type: 'number', required: true },
      { key: 'longitude', label: 'Longitude', type: 'number', required: true },
      { key: 'directionsUrl', label: 'Google Maps link', type: 'url' },
      { key: 'ownershipType', label: 'Government / private', type: 'select', options: ['Government', 'Private', 'Other'] },
      { key: 'departments', label: 'Departments (comma separated)', type: 'list' },
      { key: 'emergency', label: 'Emergency available', type: 'checkbox' },
      { key: 'open24Hours', label: 'Open 24 hours', type: 'checkbox' },
      { key: 'openNow', label: 'Open now', type: 'checkbox' },
    ],
  },
}

function makeDraft(section, record) {
  return Object.fromEntries(section.fields.map(({ key, type }) => [
    key,
    type === 'checkbox' ? Boolean(record?.[key]) : type === 'list' ? (record?.[key] || []).join(', ') : record?.[key] ?? '',
  ]))
}

function makePayload(section, draft) {
  return Object.fromEntries(section.fields.map(({ key, type }) => [
    key,
    type === 'list' ? draft[key].split(',').map((item) => item.trim()).filter(Boolean)
      : type === 'number' ? Number(draft[key])
        : draft[key],
  ]))
}

function recordTitle(entity, record) {
  return record.name || record.title || 'Untitled record'
}

export default function AdminDashboard() {
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem('mediguide-admin-key') || '')
  const [authorized, setAuthorized] = useState(false)
  const [activeSection, setActiveSection] = useState('diseases')
  const [records, setRecords] = useState({ diseases: [], medicines: [], hospitals: [] })
  const [editing, setEditing] = useState(null)
  const [draft, setDraft] = useState({})
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const section = sections[activeSection]

  async function loadAll(key = adminKey) {
    setLoading(true)
    setError('')
    try {
      const entries = await Promise.all(Object.keys(sections).map(async (entity) => {
        const response = await apiRequest(`/admin/${entity}`, { adminKey: key })
        return [entity, response.records || []]
      }))
      setRecords(Object.fromEntries(entries))
      setAuthorized(true)
      sessionStorage.setItem('mediguide-admin-key', key)
    } catch (requestError) {
      setAuthorized(false)
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (adminKey) loadAll(adminKey)
  }, [])

  function startCreate() {
    setEditing(null)
    setDraft(makeDraft(section, {}))
    setError('')
    setNotice('')
  }

  function startEdit(record) {
    setEditing(record)
    setDraft(makeDraft(section, record))
    setError('')
    setNotice('')
  }

  async function saveRecord(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    const payload = makePayload(section, draft)
    try {
      await apiRequest(`/admin/${activeSection}${editing ? `/${encodeURIComponent(editing.id)}` : ''}`, {
        method: editing ? 'PATCH' : 'POST',
        body: payload,
        adminKey,
      })
      setNotice(`${section.singular[0].toUpperCase()}${section.singular.slice(1)} saved.`)
      setEditing(null)
      setDraft({})
      await loadAll()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteRecord(record) {
    if (!window.confirm(`Delete ${recordTitle(activeSection, record)}?`)) return
    setError('')
    setNotice('')
    try {
      await apiRequest(`/admin/${activeSection}/${encodeURIComponent(record.id)}`, { method: 'DELETE', adminKey })
      if (editing?.id === record.id) setEditing(null)
      setNotice(`${section.singular[0].toUpperCase()}${section.singular.slice(1)} deleted.`)
      await loadAll()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function changeSection(entity) {
    setActiveSection(entity)
    setEditing(null)
    setDraft({})
    setError('')
    setNotice('')
  }

  return (
    <div className="page-width directory-page admin-page">
      <div className="directory-heading"><div><div className="eyebrow eyebrow-small">CONTENT CONTROL</div><h1>Admin dashboard</h1><p>Manage health information and local facility listings.</p></div><span className="location-chip"><span aria-hidden="true">⌑</span> Protected access</span></div>
      {!authorized ? <form className="admin-access" onSubmit={(event) => { event.preventDefault(); loadAll(adminKey) }}><div className="side-card-icon">⌑</div><h2>Admin access</h2><p>Enter the server-configured admin key to manage MediGuide records.</p><label htmlFor="admin-key">Admin key</label><input id="admin-key" type="password" autoComplete="current-password" value={adminKey} onChange={(event) => setAdminKey(event.target.value)} required /><button className="button button-primary" type="submit" disabled={loading}>{loading ? 'Checking…' : 'Unlock dashboard'} <span aria-hidden="true">→</span></button>{error && <p className="admin-error" role="alert">{error}</p>}</form> : <>
        <div className="admin-toolbar"><div className="admin-tabs" role="tablist" aria-label="Admin sections">{Object.entries(sections).map(([entity, item]) => <button key={entity} role="tab" aria-selected={activeSection === entity} className={activeSection === entity ? 'admin-tab admin-tab-active' : 'admin-tab'} onClick={() => changeSection(entity)}>{item.label}<span>{records[entity].length}</span></button>)}</div><button className="button button-primary admin-add-button" onClick={startCreate}><span aria-hidden="true">+</span> Add {section.singular}</button></div>
        {error && <p className="admin-error" role="alert">{error}</p>}{notice && <p className="admin-notice" role="status">{notice}</p>}
        <div className="admin-content"><section className="admin-record-list" aria-label={section.label}>{loading && !records[activeSection].length ? <p className="empty-state">Loading records…</p> : records[activeSection].length ? records[activeSection].map((record) => <article className="admin-record" key={record.id}><div><strong>{recordTitle(activeSection, record)}</strong><small>{activeSection === 'hospitals' ? `${record.address} · ${record.ownershipType || 'Other'}` : activeSection === 'medicines' ? record.category : record.description}</small></div><div className="admin-record-actions"><button className="reset-button" onClick={() => startEdit(record)}>Edit</button><button className="admin-delete-button" onClick={() => deleteRecord(record)}>Delete</button></div></article>) : <p className="empty-state">No records in this section yet.</p>}</section>
          {(editing || Object.keys(draft).length > 0) && <form className="admin-editor" onSubmit={saveRecord}><div className="admin-editor-heading"><div><span className="eyebrow eyebrow-small">{editing ? 'UPDATE RECORD' : 'NEW RECORD'}</span><h2>{editing ? `Edit ${section.singular}` : `Add ${section.singular}`}</h2></div><button type="button" className="reset-button" onClick={() => { setEditing(null); setDraft({}) }}>Close</button></div>{section.fields.map((field) => <label className={field.type === 'checkbox' ? 'admin-checkbox-field' : 'admin-field'} key={field.key}>{field.type === 'checkbox' ? <><input type="checkbox" checked={Boolean(draft[field.key])} onChange={(event) => setDraft({ ...draft, [field.key]: event.target.checked })} /><span>{field.label}</span></> : <><span>{field.label}{field.required && ' *'}</span>{field.type === 'textarea' || field.type === 'list' ? <textarea required={field.required} rows={field.type === 'list' ? 2 : 3} value={draft[field.key] || ''} onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })} /> : field.type === 'select' ? <select value={draft[field.key] || 'Other'} onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })}>{field.options.map((option) => <option key={option}>{option}</option>)}</select> : <input type={field.type || 'text'} step={field.type === 'number' ? 'any' : undefined} required={field.required} value={draft[field.key] ?? ''} onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })} />}</>}</label>)}<p className="admin-form-note">Medicine content is educational only. Do not enter individualized prescriptions or dosing instructions.</p><button className="button button-primary" type="submit">Save {section.singular}</button></form>}
        </div>
      </>}
    </div>
  )
}