import mongoose from 'mongoose'

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
  category: { type: String, required: true, trim: true, index: true },
  uses: { type: String, required: true },
  sideEffects: { type: [String], default: [] },
  warnings: { type: [String], default: [] },
  generalDosageInformation: { type: String, default: 'Follow the product label or a clinician’s instructions; this guide does not provide an individual dose.' },
  educationalOnly: { type: Boolean, default: true },
}, { timestamps: true })

export default mongoose.models.Medicine || mongoose.model('Medicine', medicineSchema)