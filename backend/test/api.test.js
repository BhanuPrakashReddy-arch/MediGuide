import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { app } from '../server.js'

let server
let baseUrl

before(async () => {
  process.env.ADMIN_API_KEY = 'test-admin-key'
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
})

async function postAnalyze(payload) {
  const response = await fetch(`${baseUrl}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return { status: response.status, body: await response.json() }
}

test('analysis asks follow-up questions before providing guidance', async () => {
  const response = await postAnalyze({ symptom: 'Left chest pain', age: 22, gender: 'Male' })
  assert.equal(response.status, 200)
  assert.equal(response.body.stage, 'questions')
  assert.equal(response.body.category, 'cardiac')
  assert.equal(response.body.nextQuestion.id, 'pain_severity')
  assert.equal('result' in response.body, false)
})

test('a breathing difficulty answer escalates a chest check-in to emergency', async () => {
  let payload = { symptom: 'Left chest pain', age: 22, gender: 'Male', answers: {} }
  let response = await postAnalyze(payload)
  const answers = {}
  const safeAnswers = {
    pain_severity: 3,
    pain_quality: 'Dull',
    radiating_pain: 'No',
    jaw_pain: 'No',
    breathing_difficulty: 'Yes',
    sweating: 'No',
    smoking: 'No',
    blood_pressure: 'No',
    diabetes: 'No',
    heart_history: 'No',
  }

  while (response.body.stage === 'questions') {
    const questionId = response.body.nextQuestion.id
    const value = safeAnswers[questionId]
    answers[questionId] = value
    payload = { symptom: 'Left chest pain', age: 22, gender: 'Male', answers }
    response = await postAnalyze(payload)
    if (questionId === 'breathing_difficulty') break
  }

  assert.equal(response.status, 200)
  assert.equal(response.body.stage, 'complete')
  assert.equal(response.body.result.severity, 'Red')
  assert.match(response.body.result.nextStep, /emergency department/i)
})

test('a completed headache check-in returns cautious educational guidance', async () => {
  const answers = {
    pain_location: 'One side',
    pain_severity: 4,
    fever: 'No',
    vomiting: 'No',
    blurred_vision: 'No',
    head_injury: 'No',
    neck_stiffness: 'No',
    sudden_onset: 'No',
  }
  let response = await postAnalyze({ symptom: 'I have a headache', age: 30, answers: {} })
  const accumulatedAnswers = {}

  while (response.body.stage === 'questions') {
    const { id } = response.body.nextQuestion
    accumulatedAnswers[id] = answers[id]
    response = await postAnalyze({
      symptom: 'I have a headache',
      age: 30,
      answers: accumulatedAnswers,
      answer: { questionId: id, value: answers[id] },
    })
  }

  assert.equal(response.status, 200)
  assert.equal(response.body.stage, 'complete')
  assert.equal(response.body.result.severity, 'Green')
  assert.match(response.body.result.summary, /cannot identify the cause or diagnose/i)
  assert.equal(response.body.result.educationalOnly, true)
  assert.equal('dosage' in response.body.result, false)
})

test('directory endpoints filter sample data and never prescribe medicines', async () => {
  const hospitals = await fetch(`${baseUrl}/api/hospitals?city=Central%20District&emergency=true`).then((response) => response.json())
  const doctors = await fetch(`${baseUrl}/api/doctor?specialization=Cardiologist&rating=4.5`).then((response) => response.json())
  const medicines = await fetch(`${baseUrl}/api/medicines?search=ibuprofen`).then((response) => response.json())

  assert.equal(hospitals.count, 2)
  assert.equal(doctors.count, 1)
  assert.equal(medicines.count, 1)
  assert.equal(medicines.medicines[0].educationalOnly, true)
  assert.equal('dosage' in medicines.medicines[0], false)
})

test('nearby care validates coordinates and returns clinics, hospitals, and pharmacies from OpenStreetMap', async () => {
  const invalid = await fetch(`${baseUrl}/api/nearby-care?latitude=13.6`)
  assert.equal(invalid.status, 400)

  const originalFetch = globalThis.fetch
  globalThis.fetch = async (url, options) => {
    if (url !== 'https://overpass-api.de/api/interpreter') return originalFetch(url, options)
    const query = new URLSearchParams(options.body).get('data')
    assert.match(query, /hospital/)
    assert.match(query, /clinic/)
    assert.match(query, /pharmacy/)
    return new Response(JSON.stringify({
      elements: [
        { type: 'node', id: 1, lat: 13.63, lon: 79.42, tags: { amenity: 'hospital', name: 'Tirupati General Hospital', 'addr:city': 'Tirupati' } },
        { type: 'way', id: 2, center: { lat: 13.64, lon: 79.41 }, tags: { amenity: 'pharmacy', name: 'Tirupati Medicals', phone: '+91 877 000 0000' } },
        { type: 'node', id: 3, lat: 13.62, lon: 79.43, tags: { healthcare: 'clinic', name: 'Tirupati Family Clinic' } },
      ],
    }), { status: 200 })
  }

  try {
    const response = await fetch(`${baseUrl}/api/nearby-care?latitude=13.6288&longitude=79.4192&radius=10000`).then((result) => result.json())
    assert.equal(response.source, 'openstreetmap')
    assert.equal(response.count, 3)
    assert.deepEqual(response.facilities.map(({ category }) => category), ['hospital', 'pharmacy', 'clinic'])
    assert.equal(response.facilities[0].address, 'Tirupati')
    assert.ok(response.facilities.every((facility) => facility.distanceMeters >= 0))
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('disease search includes linked educational medicines', async () => {
  const response = await fetch(`${baseUrl}/api/diseases?search=fever`).then((result) => result.json())
  assert.ok(response.diseases.some((disease) => disease.name === 'Fever'))
  const fever = response.diseases.find((disease) => disease.name === 'Fever')
  assert.ok(fever.recommendedMedicines.some((medicine) => medicine.name === 'Paracetamol (acetaminophen)'))
  assert.equal(fever.educationalOnly, true)
  assert.match(fever.recommendedMedicines[0].generalDosageInformation, /does not provide an individual dose/i)
})

test('admin CRUD is key-protected and hospital filters include new fields', async () => {
  const noKeyResponse = await fetch(`${baseUrl}/api/admin/hospitals`)
  assert.equal(noKeyResponse.status, 401)

  const headers = { 'Content-Type': 'application/json', 'X-Admin-Key': 'test-admin-key' }
  const createResponse = await fetch(`${baseUrl}/api/admin/hospitals`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: 'Test Community Hospital',
      address: '10 Test Street',
      city: 'Test City',
      phone: '+1-555-0199',
      latitude: 40.7,
      longitude: -73.9,
      emergency: true,
      open24Hours: false,
      openNow: true,
      ownershipType: 'Government',
    }),
  })
  const { record } = await createResponse.json()
  assert.equal(createResponse.status, 201)
  assert.ok(record.id)

  const filtered = await fetch(`${baseUrl}/api/hospitals?name=Test%20Community&ownershipType=Government&emergency=true&openNow=true`).then((response) => response.json())
  assert.equal(filtered.count, 1)
  assert.equal(filtered.hospitals[0].phone, '+1-555-0199')

  const updateResponse = await fetch(`${baseUrl}/api/admin/hospitals/${record.id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ name: 'Updated Community Hospital' }),
  })
  assert.equal(updateResponse.status, 200)

  const deleteResponse = await fetch(`${baseUrl}/api/admin/hospitals/${record.id}`, { method: 'DELETE', headers })
  assert.equal(deleteResponse.status, 200)
})

test('admin disease CRUD maintains medicine links in sample mode', async () => {
  const headers = { 'Content-Type': 'application/json', 'X-Admin-Key': 'test-admin-key' }
  const createResponse = await fetch(`${baseUrl}/api/admin/diseases`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: 'Test Seasonal Condition',
      description: 'Sample description for an educational search test.',
      symptoms: ['Sneezing'],
      precautions: ['Ask a clinician for individual guidance.'],
      medicineNames: ['Cetirizine'],
    }),
  })
  const { record } = await createResponse.json()
  assert.equal(createResponse.status, 201)

  const detail = await fetch(`${baseUrl}/api/diseases/${record.slug}`).then((response) => response.json())
  assert.ok(detail.disease.recommendedMedicines.some((medicine) => medicine.name === 'Cetirizine'))

  const deleteResponse = await fetch(`${baseUrl}/api/admin/diseases/${record.id}`, { method: 'DELETE', headers })
  assert.equal(deleteResponse.status, 200)
})

test('admin can create, update, and delete educational medicine records', async () => {
  const headers = { 'Content-Type': 'application/json', 'X-Admin-Key': 'test-admin-key' }
  const createResponse = await fetch(`${baseUrl}/api/admin/medicines`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: 'Test educational medicine',
      category: 'Test category',
      uses: 'Example educational use only.',
      sideEffects: ['Example effect'],
      warnings: ['Consult a clinician.'],
    }),
  })
  const { record } = await createResponse.json()
  assert.equal(createResponse.status, 201)

  const updateResponse = await fetch(`${baseUrl}/api/admin/medicines/${record.id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ uses: 'Updated educational use only.' }),
  })
  assert.equal(updateResponse.status, 200)
  assert.equal((await updateResponse.json()).record.uses, 'Updated educational use only.')

  const deleteResponse = await fetch(`${baseUrl}/api/admin/medicines/${record.id}`, { method: 'DELETE', headers })
  assert.equal(deleteResponse.status, 200)
})

test('invalid input receives a safe client error', async () => {
  const response = await postAnalyze({ symptom: '   ' })
  assert.equal(response.status, 400)
  assert.match(response.body.error.message, /symptom is required/i)
})

test('answers outside the question options are rejected', async () => {
  const response = await postAnalyze({
    symptom: 'headache',
    age: 30,
    answer: { questionId: 'pain_location', value: 'somewhere' },
  })
  assert.equal(response.status, 400)
  assert.deepEqual(response.body.error.details.invalidQuestionIds, ['pain_location'])
})

test('malformed JSON receives a client error', async () => {
  const response = await fetch(`${baseUrl}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{invalid json',
  })
  const body = await response.json()
  assert.equal(response.status, 400)
  assert.match(body.error.message, /JSON|Unexpected|Expected/i)
})