import mongoose from 'mongoose'

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, index: true },
  specialization: { type: String, required: true, trim: true, index: true },
  department: { type: String, default: '' },
  hospital: { type: String, required: true, trim: true, index: true },
  experienceYears: { type: Number, min: 0, default: 0 },
  rating: { type: Number, min: 0, max: 5, default: null, index: true },
  availableToday: { type: Boolean, default: false },
  phone: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
}, { timestamps: true })

export default mongoose.models.Doctor || mongoose.model('Doctor', doctorSchema)