import mongoose from 'mongoose'

export async function connectDB() {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGODB_URI is required in production.')
    }
    console.warn('MONGODB_URI is not set. Directory APIs will use sample JSON data.')
    return false
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
  console.info(`MongoDB connected: ${mongoose.connection.host}`)
  return true
}