import mongoose from 'mongoose'

const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, index: true },
  address: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true, index: true },
  phone: { type: String, default: '' },
  latitude: { type: Number, min: -90, max: 90, default: null },
  longitude: { type: Number, min: -180, max: 180, default: null },
  directionsUrl: { type: String, default: '' },
  open24Hours: { type: Boolean, default: false, index: true },
  openNow: { type: Boolean, default: false, index: true },
  ownershipType: { type: String, enum: ['Government', 'Private', 'Other'], default: 'Other', index: true },
  image: { type: String, default: '' },
  departments: { type: [String], default: [], index: true },
  specialization: { type: [String], default: [], index: true },
  emergency: { type: Boolean, default: false, index: true },
  rating: { type: Number, min: 0, max: 5, default: null },
  source: { type: String, enum: ['sample', 'google-places', 'curated'], default: 'curated' },
}, { timestamps: true })

hospitalSchema.index({ latitude: 1, longitude: 1 })

export default mongoose.models.Hospital || mongoose.model('Hospital', hospitalSchema)