import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../middleware/errorHandler.js'
import { analyzeSymptom } from '../services/symptomAnalyzer.js'

export const analyze = asyncHandler(async (req, res) => {
  const { symptom, name, age, gender, answers, answer } = req.body || {}
  if (typeof symptom !== 'string' || !symptom.trim()) {
    throw new ApiError(400, 'symptom is required and must be a non-empty string.')
  }
  if (symptom.length > 500) throw new ApiError(400, 'symptom must be 500 characters or fewer.')
  if (name !== undefined && (typeof name !== 'string' || name.length > 100)) {
    throw new ApiError(400, 'name must be a string of 100 characters or fewer.')
  }
  if (gender !== undefined && (typeof gender !== 'string' || gender.length > 40)) {
    throw new ApiError(400, 'gender must be a string of 40 characters or fewer.')
  }
  if (answers && Object.values(answers).some((value) => typeof value === 'string' && value.length > 1000)) {
    throw new ApiError(400, 'Each text answer must be 1000 characters or fewer.')
  }
  if (typeof answer?.value === 'string' && answer.value.length > 1000) {
    throw new ApiError(400, 'Each text answer must be 1000 characters or fewer.')
  }

  const result = await analyzeSymptom({ symptom, name, age, gender, answers, answer })
  res.status(200).json(result)
})