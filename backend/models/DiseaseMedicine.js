import mongoose from 'mongoose'

const diseaseMedicineSchema = new mongoose.Schema({
  diseaseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Disease', required: true, index: true },
  medicineId: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true, index: true },
  generalDosageInformation: { type: String, default: 'Follow the product label or a clinician’s instructions; this guide does not provide an individual dose.' },
}, { timestamps: true })

diseaseMedicineSchema.index({ diseaseId: 1, medicineId: 1 }, { unique: true })

export default mongoose.models.DiseaseMedicine || mongoose.model('DiseaseMedicine', diseaseMedicineSchema)