import 'dotenv/config'
import mongoose from 'mongoose'
import Disease from '../models/Disease.js'
import DiseaseMedicine from '../models/DiseaseMedicine.js'
import Hospital from '../models/Hospital.js'
import Medicine from '../models/Medicine.js'
import { connectDB } from '../config/db.js'

try {
  const connected = await connectDB()
  if (!connected) throw new Error('Set MONGODB_URI before running database migrations.')

  await Promise.all([
    Hospital.updateMany({}, [{ $set: {
      phone: { $ifNull: ['$phone', ''] },
      directionsUrl: { $ifNull: ['$directionsUrl', ''] },
      open24Hours: { $ifNull: ['$open24Hours', false] },
      openNow: { $ifNull: ['$openNow', false] },
      ownershipType: { $ifNull: ['$ownershipType', 'Other'] },
    } }]),
    Medicine.updateMany({}, { $set: { educationalOnly: true } }),
    Disease.createIndexes(),
    DiseaseMedicine.createIndexes(),
    Hospital.createIndexes(),
    Medicine.createIndexes(),
  ])
  console.info('Additive MediGuide migrations completed; existing records were preserved.')
} catch (error) {
  console.error('Database migration failed.', error)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}