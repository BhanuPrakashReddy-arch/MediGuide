import { ApiError } from '../middleware/errorHandler.js'

const ageQuestion = {
  id: 'age',
  prompt: 'How old are you?',
  type: 'number',
}

const genderQuestion = {
  id: 'gender',
  prompt: 'What is your gender? You can skip this question.',
  type: 'single',
  options: ['Female', 'Male', 'Non-binary', 'Prefer not to say'],
}

export function buildQuestionSet(category, profile = {}) {
  const questions = []
  if (!Number.isInteger(Number(profile.age)) || Number(profile.age) < 0 || Number(profile.age) > 120) {
    questions.push(ageQuestion)
  }
  if (category.category === 'cardiac' && !profile.gender) {
    questions.push(genderQuestion)
  }
  questions.push(...category.questions)
  return questions
}

export function validateAnswerIds(questions, answers) {
  const allowed = new Set([...questions.map((question) => question.id), 'age', 'gender'])
  const unknown = Object.keys(answers).filter((id) => !allowed.has(id))
  if (unknown.length) {
    throw new ApiError(400, 'One or more answer IDs do not belong to this symptom check-in.', { unknownQuestionIds: unknown })
  }
}

export function validateAnswerValues(questions, answers) {
  const invalid = []
  for (const question of questions) {
    const value = answers[question.id]
    if (value === undefined || value === null || String(value).trim() === '') continue

    if (question.type === 'single') {
      const valid = typeof value === 'string' && question.options.some((option) => option.toLowerCase() === value.trim().toLowerCase())
      if (!valid) invalid.push(question.id)
    } else if (question.type === 'number') {
      const number = typeof value === 'boolean' ? NaN : Number(value)
      const minimum = question.id === 'pain_severity' ? 1 : 0
      const maximum = question.id === 'pain_severity' ? 10 : question.id === 'age' ? 120 : 3650
      if (!Number.isFinite(number) || number < minimum || number > maximum) invalid.push(question.id)
    } else if (question.type === 'text' && (typeof value !== 'string' || value.length > 1000)) {
      invalid.push(question.id)
    }
  }

  if (invalid.length) {
    throw new ApiError(400, 'One or more answers have an invalid value.', { invalidQuestionIds: invalid })
  }
}

export function getNextQuestion(questions, answers, profile = {}) {
  return questions.find((question) => {
    const value = question.id === 'age' ? (answers.age ?? profile.age) : question.id === 'gender' ? (answers.gender ?? profile.gender) : answers[question.id]
    return value === undefined || value === null || String(value).trim() === ''
  }) || null
}

export function getProgress(questions, answers, profile = {}) {
  const answered = questions.filter((question) => {
    const value = question.id === 'age' ? (answers.age ?? profile.age) : question.id === 'gender' ? (answers.gender ?? profile.gender) : answers[question.id]
    return value !== undefined && value !== null && String(value).trim() !== ''
  }).length
  return { answered, total: questions.length }
}