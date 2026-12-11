import 'dotenv/config'
import doctorData from '../data/doctors.json' with { type: 'json' }
import diseaseData from '../data/diseases.json' with { type: 'json' }
import hospitalData from '../data/hospitals.json' with { type: 'json' }
import medicineData from '../data/medicines.json' with { type: 'json' }
import symptomData from '../data/symptoms.json' with { type: 'json' }
import { connectDB } from '../config/db.js'
import Doctor from '../models/Doctor.js'
import Disease from '../models/Disease.js'
import DiseaseMedicine from '../models/DiseaseMedicine.js'
import Hospital from '../models/Hospital.js'
import Medicine from '../models/Medicine.js'
import Symptom from '../models/Symptom.js'
import mongoose from 'mongoose'

try {
  const connected = await connectDB()
  if (!connected) throw new Error('Set MONGODB_URI before running the seed script.')

  await Promise.all([
    Hospital.bulkWrite(hospitalData.map((record) => ({
      updateOne: { filter: { name: record.name, address: record.address }, update: { $set: record }, upsert: true },
    }))),
    Doctor.bulkWrite(doctorData.map((record) => ({
      updateOne: { filter: { name: record.name, hospital: record.hospital }, update: { $set: record }, upsert: true },
    }))),
    Medicine.bulkWrite(medicineData.map((record) => ({
      updateOne: { filter: { name: record.name }, update: { $set: record }, upsert: true },
    }))),
    Disease.bulkWrite(diseaseData.map(({ medicineNames, ...record }) => ({
      updateOne: { filter: { slug: record.slug }, update: { $set: record }, upsert: true },
    }))),
    Symptom.bulkWrite(symptomData.map((record) => ({
      updateOne: { filter: { category: record.category }, update: { $set: record }, upsert: true },
    }))),
  ])
  const [diseases, medicines] = await Promise.all([
    Disease.find({ slug: { $in: diseaseData.map((disease) => disease.slug) } }),
    Medicine.find({ name: { $in: medicineData.map((medicine) => medicine.name) } }),
  ])
  const diseaseBySlug = new Map(diseases.map((disease) => [disease.slug, disease]))
  const medicineByName = new Map(medicines.map((medicine) => [medicine.name, medicine]))
  const mappings = diseaseData.flatMap((disease) => disease.medicineNames.map((medicineName) => {
    const diseaseRecord = diseaseBySlug.get(disease.slug)
    const medicineRecord = medicineByName.get(medicineName)
    return diseaseRecord && medicineRecord ? {
      updateOne: {
        filter: { diseaseId: diseaseRecord._id, medicineId: medicineRecord._id },
        update: { $setOnInsert: { diseaseId: diseaseRecord._id, medicineId: medicineRecord._id } },
        upsert: true,
      },
    } : null
  })).filter(Boolean)
  if (mappings.length) await DiseaseMedicine.bulkWrite(mappings)
  console.info(`Seeded ${hospitalData.length} hospitals, ${doctorData.length} doctors, ${medicineData.length} medicines, ${diseaseData.length} diseases, ${mappings.length} disease-medicine links, and ${symptomData.length} symptom categories.`)
} catch (error) {
  console.error('Database seeding failed.', error)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}