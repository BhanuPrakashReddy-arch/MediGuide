import mongoose from 'mongoose'

const diseaseSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true, index: true },
  slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
  description: { type: String, required: true },
  symptoms: { type: [String], default: [] },
  precautions: { type: [String], default: [] },
  generalCareInformation: { type: String, default: '' },
  educationalOnly: { type: Boolean, default: true },
}, { timestamps: true })

export default mongoose.models.Disease || mongoose.model('Disease', diseaseSchema)