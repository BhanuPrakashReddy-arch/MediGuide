const immediatePatterns = [
  /\b(severe|crushing) chest (pain|pressure)\b/i,
  /\bheart attack\b/i,
  /\bstroke symptoms?\b/i,
  /\b(face droop|sudden weakness|slurred speech)\b/i,
  /\b(difficulty breathing|shortness of breath|cannot breathe|can't breathe)\b/i,
  /\b(unconscious|not waking|heavy bleeding)\b/i,
  /\b(poisoning|swallowed poison|snake ?bite)\b/i,
]

function isAffirmative(value) {
  if (typeof value === 'boolean') return value
  const normalized = String(value).trim().toLowerCase()
  return ['yes', 'y', 'true', '1', 'both'].includes(normalized)
}

function hasSeverePain(value) {
  const number = Number.parseFloat(String(value).match(/\d+(?:\.\d+)?/)?.[0])
  return Number.isFinite(number) && number >= 8
}

export function hasImmediateEmergency(symptom) {
  const normalized = symptom.trim()
  const negativePattern = /\b(no|not|without|denies)\s+(?:any\s+)?(?:severe\s+|crushing\s+)?(?:chest pain|chest pressure|difficulty breathing|shortness of breath|breathing difficulty)\b/i
  if (negativePattern.test(normalized)) return false
  return immediatePatterns.some((pattern) => pattern.test(normalized))
}

export function evaluateSeverity({ category, symptom, answers, age }) {
  const reasons = []
  if (hasImmediateEmergency(symptom)) reasons.push('The symptom description includes a potential emergency warning sign.')

  for (const questionId of category.redFlagQuestionIds) {
    if (isAffirmative(answers[questionId])) reasons.push(`A potentially urgent response was reported for ${questionId.replaceAll('_', ' ')}.`)
  }

  if (category.category === 'cardiac' && hasSeverePain(answers.pain_severity)) {
    reasons.push('Severe chest pain was reported.')
  }
  if (category.category === 'mental_health' && isAffirmative(answers.immediate_safety)) {
    reasons.push('Immediate safety concerns were reported.')
  }
  if (reasons.length) return { level: 'Red', immediate: true, reasons }

  const yellowReasons = []
  for (const questionId of category.yellowFlagQuestionIds) {
    const value = answers[questionId]
    if (questionId === 'duration') {
      const days = Number(value)
      if (Number.isFinite(days) && days >= 4) yellowReasons.push('Symptoms have continued for several days.')
      continue
    }
    if (questionId === 'pain_severity' && hasSeverePain(value)) {
      yellowReasons.push('Severe pain was reported and should be assessed.')
      continue
    }
    if (questionId === 'pregnancy_possible' && /yes/i.test(String(value))) {
      yellowReasons.push('Pregnancy may be relevant to care decisions.')
      continue
    }
    if (isAffirmative(value) || /worse|a lot|recent travel/i.test(String(value))) {
      yellowReasons.push(`A response may need clinical review for ${questionId.replaceAll('_', ' ')}.`)
    }
  }
  if (age < 3 && Number.isFinite(age)) yellowReasons.push('Very young age can require prompt professional assessment.')
  return yellowReasons.length ? { level: 'Yellow', immediate: false, reasons: yellowReasons } : { level: 'Green', immediate: false, reasons: [] }
}