import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { hospitals } from '../data/hospitals.js'

const commonQuestions = [
  { key: 'age', prompt: 'How old are you?', choices: ['Under 18', '18–39', '40–64', '65+'] },
  { key: 'duration', prompt: 'When did this start?', choices: ['Today', '1–3 days ago', 'More than 3 days ago', 'More than a week ago'] },
]

const pathways = [
  { match: /chest|heart|tightness|pressure/i, questions: [
    { key: 'sex', prompt: 'What sex were you assigned at birth? This can provide context, but you can skip this question.', choices: ['Female', 'Male', 'Prefer not to say'] },
    { key: 'pain', prompt: 'How strong is the discomfort on a scale of 1 to 10?', choices: ['Mild (1–3)', 'Moderate (4–6)', 'Severe (7–10)'] },
    { key: 'breathing', prompt: 'Are you having difficulty breathing?', choices: ['No', 'Yes'] },
    { key: 'activity', prompt: 'Does it worsen when you walk or exert yourself?', choices: ['No', 'Yes'] },
    { key: 'sweating', prompt: 'Do you also have unusual sweating, nausea, or faintness?', choices: ['No', 'Yes'] },
    { key: 'history', prompt: 'Have you been diagnosed with high blood pressure, diabetes, or heart disease?', choices: ['No', 'High blood pressure', 'Diabetes', 'Heart disease', 'More than one'] },
    { key: 'smoking', prompt: 'Do you currently smoke or have a history of smoking?', choices: ['No', 'Yes', 'Prefer not to say'] },
  ] },
  { match: /headache|migraine/i, questions: [
    { key: 'location', prompt: 'Where do you feel the pain most?', choices: ['Front', 'One side', 'Back of head', 'All over'] },
    { key: 'vision', prompt: 'Any blurred vision, confusion, or weakness?', choices: ['No', 'Yes'] },
    { key: 'injury', prompt: 'Did this start after a head injury?', choices: ['No', 'Yes'] },
    { key: 'vomiting', prompt: 'Have you been vomiting?', choices: ['No', 'Yes'] },
  ] },
  { match: /fever|temperature|chill/i, questions: [
    { key: 'temperature', prompt: 'Have you measured your temperature?', choices: ['Below 38°C / 100.4°F', '38–39°C / 100.4–102.2°F', 'Above 39°C / 102.2°F', 'Not measured'] },
    { key: 'cough', prompt: 'Do you also have a cough or sore throat?', choices: ['No', 'Cough', 'Sore throat', 'Both'] },
    { key: 'vomiting', prompt: 'Any vomiting or difficulty keeping fluids down?', choices: ['No', 'Yes'] },
    { key: 'aches', prompt: 'Are you experiencing body aches or chills?', choices: ['No', 'Yes'] },
    { key: 'travel', prompt: 'Have you travelled recently or been around someone who is unwell?', choices: ['No', 'Travelled recently', 'Close contact with someone unwell', 'Both'] },
  ] },
  { match: /stomach|abdominal|belly|nausea/i, questions: [
    { key: 'location', prompt: 'Where is the discomfort strongest?', choices: ['Upper abdomen', 'Lower abdomen', 'One side', 'All over'] },
    { key: 'pain', prompt: 'How strong is the pain from 1 to 10?', choices: ['Mild (1–3)', 'Moderate (4–6)', 'Severe (7–10)'] },
    { key: 'vomiting', prompt: 'Have you had repeated vomiting or blood in your stool?', choices: ['No', 'Yes'] },
    { key: 'fluids', prompt: 'Can you keep fluids down?', choices: ['Yes', 'No'] },
  ] },
  { match: /cold|cough|throat|flu|breath/i, questions: [
    { key: 'breathing', prompt: 'Are you having difficulty breathing?', choices: ['No', 'Yes'] },
    { key: 'fever', prompt: 'Do you have a fever?', choices: ['No', 'Yes', 'Not sure'] },
    { key: 'duration', prompt: 'Is the cough getting worse?', choices: ['No', 'About the same', 'Yes'] },
  ] },
  { match: /back|spine|lower back/i, questions: [
    { key: 'injury', prompt: 'Did this begin after a fall or injury?', choices: ['No', 'Yes'] },
    { key: 'weakness', prompt: 'Do you have new leg weakness or numbness?', choices: ['No', 'Yes'] },
    { key: 'bladder', prompt: 'Any new difficulty controlling your bladder or bowels?', choices: ['No', 'Yes'] },
    { key: 'activity', prompt: 'Does movement or a particular position change the pain?', choices: ['No', 'Better with movement', 'Worse with movement'] },
  ] },
  { match: /rash|skin|allerg|itch|hives/i, questions: [
    { key: 'breathing', prompt: 'Any trouble breathing, or swelling around your face or throat?', choices: ['No', 'Yes'] },
    { key: 'spread', prompt: 'Is the rash spreading quickly or affecting a large area?', choices: ['No', 'Yes'] },
    { key: 'medicine', prompt: 'Did it start after taking a new medicine or using a new product?', choices: ['No', 'New medicine', 'New skin product', 'Not sure'] },
  ] },
]

const urgentPattern = /difficulty breathing|can't breathe|cannot breathe|heavy bleeding|unconscious|not waking|stroke|face droop|sudden weakness|severe chest pain|crushing chest|blue lips/i

function createQuestions(symptom) {
  const pathway = pathways.find((item) => item.match.test(symptom))
  return [...commonQuestions, ...(pathway?.questions || [
    { key: 'change', prompt: 'Is the symptom getting better, staying the same, or getting worse?', choices: ['Getting better', 'About the same', 'Getting worse'] },
    { key: 'other', prompt: 'Have you noticed any other symptoms alongside this?', choices: ['No', 'Yes'] },
    { key: 'concern', prompt: 'Is there anything about this that especially worries you?', choices: ['No', 'Yes'] },
  ])]
}

function makeSummary(symptom, answers) {
  const hasRedFlag = Object.entries(answers).some(([key, value]) => (
    (['breathing', 'vision', 'injury', 'sweating', 'weakness', 'bladder', 'spread'].includes(key) && value === 'Yes') ||
    (key === 'fluids' && value === 'No') ||
    (key === 'pain' && /chest|heart|tightness|pressure/i.test(symptom) && /severe/i.test(value))
  ))
  const elevated = hasRedFlag || Object.values(answers).some((value) => /getting worse|more than a week|more than 3 days|above 39/i.test(value))
  const possibleCauses = /chest|heart|tightness|pressure/i.test(symptom)
    ? 'Chest discomfort can have muscle, digestive, heart, or lung-related causes.'
    : /fever|temperature|chill/i.test(symptom)
      ? 'Fever can accompany a viral illness or another infection.'
      : /headache|migraine/i.test(symptom)
        ? 'Headaches can be related to tension, migraine, dehydration, or illness.'
        : /stomach|abdominal|belly|nausea/i.test(symptom)
          ? 'Stomach discomfort can have digestive, infectious, or other causes.'
          : /back|spine/i.test(symptom)
            ? 'Back discomfort can be related to muscles, joints, or other causes.'
            : /rash|skin|allerg|itch|hives/i.test(symptom)
              ? 'Skin symptoms can be related to irritation, allergy, infection, or a medicine reaction.'
              : /cold|cough|throat|flu|breath/i.test(symptom)
                ? 'Cough and cold symptoms can accompany respiratory infections, allergies, or irritation.'
                : 'Many different causes can produce symptoms like these.'
  const careOption = /chest|heart|tightness|pressure/i.test(symptom)
    ? 'A clinician can assess chest discomfort; seek emergency care for severe or worsening symptoms.'
    : /headache|migraine/i.test(symptom)
      ? 'Consider a general physician for persistent headaches or new concerns.'
      : 'Consider speaking with a general physician if symptoms persist, worsen, or concern you.'
  return {
    level: hasRedFlag ? 'urgent' : elevated ? 'attention' : 'self-care',
    label: hasRedFlag ? 'Prompt medical attention' : elevated ? 'Consider speaking with a clinician' : 'Monitor and take care',
    overview: `Based on your answers, this may be related to several possible causes. ${possibleCauses} This check-in cannot determine which cause applies or diagnose a condition. ${careOption}`,
  }
}

function ChatBubble({ message }) {
  return <div className={`chat-row ${message.role === 'user' ? 'chat-row-user' : ''}`}><span className={`chat-avatar ${message.role === 'user' ? 'chat-avatar-user' : ''}`}>{message.role === 'user' ? 'Y' : '✚'}</span><div className="chat-message"><span className="chat-author">{message.role === 'user' ? 'You' : 'MediGuide'}</span><p>{message.text}</p></div></div>
}

export default function Analyze() {
  const [symptom, setSymptom] = useState('')
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [questions, setQuestions] = useState([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [summary, setSummary] = useState(null)
  const [urgent, setUrgent] = useState(false)
  const bottomRef = useRef(null)
  const currentQuestion = questions[questionIndex]

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, currentQuestion, summary, urgent])

  useEffect(() => {
    const initial = sessionStorage.getItem('mediguide-symptom') || ''
    if (initial) {
      sessionStorage.removeItem('mediguide-symptom')
      setInput(initial)
      beginCheckIn(initial)
    }
  }, [])

  function beginCheckIn(description) {
    const clean = description.trim()
    if (!clean) return
    setSymptom(clean)
    setMessages([{ role: 'assistant', text: 'Hello! I can help you think through what to do next. I cannot diagnose or replace a clinician. If you have severe symptoms right now, contact emergency services.' }, { role: 'user', text: clean }])
    setInput('')
    if (urgentPattern.test(clean)) {
      setUrgent(true)
      setMessages((existing) => [...existing, { role: 'assistant', text: 'What you described can be an emergency. Please contact your local emergency service now. Do not wait for this check-in to finish.' }])
      return
    }
    const nextQuestions = createQuestions(clean)
    setQuestions(nextQuestions)
    setQuestionIndex(0)
    setAnswers({})
    setSummary(null)
    setUrgent(false)
    setMessages((existing) => [...existing, { role: 'assistant', text: nextQuestions[0].prompt }])
  }

  function answerQuestion(answer) {
    if (!currentQuestion || !answer.trim()) return
    const updatedAnswers = { ...answers, [currentQuestion.key]: answer }
    setAnswers(updatedAnswers)
    setMessages((existing) => [...existing, { role: 'user', text: answer }])
    if (urgentPattern.test(answer) || ((currentQuestion.key === 'breathing' || currentQuestion.key === 'sweating' || currentQuestion.key === 'vision' || currentQuestion.key === 'injury') && answer === 'Yes')) {
      setUrgent(true)
      setMessages((existing) => [...existing, { role: 'assistant', text: 'That answer may indicate a serious problem. Please contact your local emergency service or seek urgent medical care now.' }])
      return
    }
    const nextIndex = questionIndex + 1
    setQuestionIndex(nextIndex)
    if (nextIndex < questions.length) {
      setMessages((existing) => [...existing, { role: 'assistant', text: questions[nextIndex].prompt }])
    } else {
      setSummary(makeSummary(symptom, updatedAnswers))
      setMessages((existing) => [...existing, { role: 'assistant', text: 'Thank you for sharing that. Here is an educational summary based on your answers.' }])
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (currentQuestion) answerQuestion(input)
    else if (!symptom || summary || urgent) beginCheckIn(input)
  }

  function resetCheckIn() {
    setSymptom('')
    setMessages([])
    setQuestions([])
    setQuestionIndex(0)
    setAnswers({})
    setSummary(null)
    setUrgent(false)
    setInput('')
  }

  return (
    <div className="page-width analyze-page">
      <div className="analyze-heading"><div><div className="eyebrow eyebrow-small">A GUIDED CHECK-IN</div><h1>Let’s talk about how you feel.</h1><p>A few questions can help you explore possible next steps.</p></div><span className="privacy-note"><span>⌑</span> Private check-in</span></div>
      <div className="analyze-layout">
        <section className="chat-panel" aria-label="Symptom check-in chat">
          <div className="chat-panel-top"><div className="chat-status"><span className="chat-status-icon">✚</span><span><strong>MediGuide assistant</strong><small><i /> Here to help you find a next step</small></span></div>{symptom && <button className="reset-button" onClick={resetCheckIn}>New check-in <span aria-hidden="true">↻</span></button>}</div>
          <div className="chat-history">
            {!messages.length ? <div className="chat-welcome"><span className="welcome-icon">✳</span><h2>What’s on your mind?</h2><p>Tell me what you’re experiencing. I’ll ask a few questions and share general guidance.</p><div className="starter-prompts">{['I have a fever', 'I have a headache', 'My chest feels uncomfortable'].map((prompt) => <button key={prompt} onClick={() => beginCheckIn(prompt)}>{prompt}<span aria-hidden="true">→</span></button>)}</div></div> : <>{messages.map((message, index) => <ChatBubble key={`${index}-${message.role}`} message={message} />)}{currentQuestion && !summary && !urgent && <div className="quick-answers" aria-label="Suggested answers">{currentQuestion.choices?.map((choice) => <button key={choice} onClick={() => answerQuestion(choice)}>{choice}</button>)}</div>}{urgent && <div className="chat-alert"><strong>Seek urgent care now</strong><p>Call your local emergency number. You can also view nearby facilities below.</p><Link to="/emergency">Emergency information <span aria-hidden="true">→</span></Link></div>}{summary && <div className={`health-summary summary-${summary.level}`}><div className="summary-label"><span className="summary-dot" />{summary.label}</div><h3>Your check-in summary</h3><p>{summary.overview}</p><div className="summary-section"><strong>What you can do</strong><p>{summary.level === 'urgent' ? 'Seek urgent medical care now. Do not delay to try home treatment.' : summary.level === 'attention' ? 'Consider arranging a medical assessment, particularly if symptoms continue or worsen.' : 'Rest, drink fluids as appropriate, and keep track of how your symptoms change.'}</p></div><div className="summary-section"><strong>When to get help</strong><p>If symptoms worsen, feel severe, or you are concerned, contact a healthcare professional. Call emergency services for trouble breathing, severe chest pain, fainting, heavy bleeding, or sudden weakness.</p></div><div className="summary-actions"><Link className="button button-primary" to={summary.level === 'urgent' ? '/emergency' : '/hospitals'}>{summary.level === 'urgent' ? 'Emergency information' : 'Explore nearby care'} <span aria-hidden="true">→</span></Link><Link className="summary-secondary" to="/medicines">Medicine information</Link></div></div>}{!currentQuestion && !summary && !urgent && <div className="chat-row"><span className="chat-avatar">✚</span><div className="chat-message"><span className="chat-author">MediGuide</span><p>Tell me what you’re experiencing to get started.</p></div></div>}</>}
            <div ref={bottomRef} />
          </div>
          <form className="chat-composer" onSubmit={handleSubmit}><label className="sr-only" htmlFor="chat-input">{currentQuestion ? 'Your answer' : 'Describe your symptoms'}</label><input id="chat-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder={currentQuestion ? 'Type your answer...' : 'Describe what you’re feeling...'} /><button className="send-button" type="submit" disabled={!input.trim()} aria-label="Send message">↑</button></form>
          <p className="chat-disclaimer">Educational support only. Not a diagnosis or substitute for professional care.</p>
        </section>
        <aside className="analyze-side"><div className="side-card side-safety"><span className="side-card-icon">✳</span><h3>Your safety comes first</h3><p>If symptoms feel severe or rapidly worsen, don’t wait for an online check-in.</p><Link to="/emergency">Emergency help <span aria-hidden="true">↗</span></Link></div><div className="side-card side-nearby"><span className="side-label">NEARBY CARE</span><h3>Care is close by.</h3>{hospitals.slice(0, 2).map((hospital) => <div className="mini-hospital" key={hospital.id}><span className="mini-hospital-icon">✚</span><span><strong>{hospital.name}</strong><small>{hospital.distance} · {hospital.emergency ? 'Emergency care' : 'Clinic'}</small></span></div>)}<Link className="side-view-link" to="/hospitals">View all facilities <span aria-hidden="true">→</span></Link></div><div className="side-note"><span className="disclaimer-mark">i</span><p>Health information here is general and educational. A qualified health professional can assess your individual needs.</p></div></aside>
      </div>
    </div>
  )
}