import mongoose from 'mongoose'

const questionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  prompt: { type: String, required: true },
  type: { type: String, enum: ['single', 'number', 'text'], default: 'single' },
  options: { type: [String], default: [] },
}, { _id: false })

const symptomSchema = new mongoose.Schema({
  category: { type: String, required: true, unique: true, index: true },
  label: { type: String, required: true },
  triggerTerms: { type: [String], default: [] },
  questions: { type: [questionSchema], default: [] },
  redFlagQuestionIds: { type: [String], default: [] },
  yellowFlagQuestionIds: { type: [String], default: [] },
  possibleConditions: { type: [String], default: [] },
  homeCare: { type: [String], default: [] },
  warningSigns: { type: [String], default: [] },
  recommendedSpecialist: { type: String, default: 'General physician' },
  recommendedDepartment: { type: String, default: 'General medicine' },
  medicineEducation: { type: [String], default: [] },
}, { timestamps: true })

export default mongoose.models.Symptom || mongoose.model('Symptom', symptomSchema)