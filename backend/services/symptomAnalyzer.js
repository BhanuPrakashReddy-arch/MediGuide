import symptomCatalog from '../data/symptoms.json' with { type: 'json' }
import { ApiError } from '../middleware/errorHandler.js'
import Symptom from '../models/Symptom.js'
import { buildQuestionSet, getNextQuestion, getProgress, validateAnswerIds, validateAnswerValues } from './questionEngine.js'
import { evaluateSeverity, hasImmediateEmergency } from '../utils/severityEngine.js'
import { buildRecommendation } from './recommendationEngine.js'

const generalCategory = symptomCatalog.find((category) => category.category === 'general')
let cachedCatalog = null
let cacheExpiresAt = 0

function sortCatalog(categories) {
  return categories
    .filter((category) => category.category !== 'general')
    .sort((left, right) => Math.max(0, ...right.triggerTerms.map((term) => term.length)) - Math.max(0, ...left.triggerTerms.map((term) => term.length)))
}

async function loadCatalog() {
  if (Symptom.db.readyState !== 1) return sortCatalog(symptomCatalog)
  if (cachedCatalog && Date.now() < cacheExpiresAt) return cachedCatalog

  const databaseCatalog = await Symptom.find().lean()
  cachedCatalog = databaseCatalog.length ? sortCatalog(databaseCatalog) : sortCatalog(symptomCatalog)
  cacheExpiresAt = Date.now() + 60_000
  return cachedCatalog
}

export function classifySymptom(symptom, categories = sortCatalog(symptomCatalog)) {
  const normalized = symptom.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ').trim()
  return categories.find((category) => category.triggerTerms.some((term) => normalized.includes(term))) || generalCategory
}

function validateProfile(input) {
  const age = input.age ?? input.answers?.age
  if (age !== undefined && (!Number.isInteger(Number(age)) || Number(age) < 0 || Number(age) > 120)) {
    throw new ApiError(400, 'age must be a whole number between 0 and 120.')
  }
  if (input.answers !== undefined && (typeof input.answers !== 'object' || input.answers === null || Array.isArray(input.answers))) {
    throw new ApiError(400, 'answers must be an object keyed by question ID.')
  }
  if (input.answer !== undefined && (!input.answer || typeof input.answer !== 'object' || typeof input.answer.questionId !== 'string' || input.answer.value === undefined)) {
    throw new ApiError(400, 'answer must include questionId and value.')
  }
}

export async function analyzeSymptom(input) {
  validateProfile(input)
  const symptom = input.symptom.trim()
  const answers = { ...(input.answers || {}) }
  if (input.answer) answers[input.answer.questionId] = input.answer.value

  const category = classifySymptom(symptom, await loadCatalog())
  const profile = { age: input.age ?? answers.age, gender: input.gender ?? answers.gender }
  const questions = buildQuestionSet(category, profile)
  validateAnswerIds(questions, answers)
  validateAnswerValues(questions, answers)

  if (hasImmediateEmergency(symptom)) {
    const severity = { level: 'Red', immediate: true, reasons: ['The symptom description includes a potential emergency warning sign.'] }
    return {
      stage: 'complete',
      category: category.category,
      categoryLabel: category.label,
      message: 'A symptom check-in must not delay emergency care. Contact your local emergency service now.',
      result: buildRecommendation({ category, symptom, answers, severity }),
    }
  }

  const severity = evaluateSeverity({ category, symptom, answers, age: Number(profile.age) })
  if (severity.level === 'Red') {
    return {
      stage: 'complete',
      category: category.category,
      categoryLabel: category.label,
      progress: getProgress(questions, answers, profile),
      message: 'A symptom check-in must not delay emergency care. Contact your local emergency service now.',
      result: buildRecommendation({ category, symptom, answers, severity }),
    }
  }

  const nextQuestion = getNextQuestion(questions, answers, profile)
  const progress = getProgress(questions, answers, profile)
  if (nextQuestion) {
    return {
      stage: 'questions',
      category: category.category,
      categoryLabel: category.label,
      progress,
      nextQuestion,
      message: 'Answer one question at a time. This educational check-in does not diagnose conditions.',
    }
  }

  return {
    stage: 'complete',
    category: category.category,
    categoryLabel: category.label,
    progress,
    result: buildRecommendation({ category, symptom, answers, severity }),
  }
}