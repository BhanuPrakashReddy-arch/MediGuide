import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import { pathToFileURL } from 'node:url'
import { connectDB } from './config/db.js'
import { ApiError, errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import analyzeRoutes from './routes/analyzeRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import diseaseRoutes from './routes/diseaseRoutes.js'
import doctorRoutes from './routes/doctorRoutes.js'
import hospitalRoutes from './routes/hospitalRoutes.js'
import medicineRoutes from './routes/medicineRoutes.js'
import nearbyCareRoutes from './routes/nearbyCareRoutes.js'

export const app = express()
app.disable('x-powered-by')
app.use(cors({
  origin(origin, callback) {
    const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:3000')
      .split(',').map((value) => value.trim()).filter(Boolean)
    const vercelOrigins = ['VERCEL_URL', 'VERCEL_PROJECT_PRODUCTION_URL']
      .map((key) => process.env[key])
      .filter(Boolean)
      .map((host) => host.startsWith('http') ? new URL(host).origin : `https://${host}`)
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin) || vercelOrigins.includes(origin)) return callback(null, true)
    return callback(new ApiError(403, 'This origin is not allowed by CORS.'))
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Admin-Key'],
}))
app.use(express.json({ limit: '32kb' }))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'sample-data' })
})
app.use('/api/analyze', analyzeRoutes)
app.use('/api/hospitals', hospitalRoutes)
app.use('/api/nearby-care', nearbyCareRoutes)
app.use('/api/diseases', diseaseRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/doctors', doctorRoutes)
app.use('/api/doctor', doctorRoutes)
app.use('/api/medicines', medicineRoutes)
app.use(notFoundHandler)
app.use(errorHandler)

export default app

export async function startServer() {
  await connectDB()
  const port = Number(process.env.PORT) || 5000
  const server = app.listen(port, () => console.info(`MediGuide API listening on port ${port}`))

  const shutdown = () => server.close(async () => {
    await mongoose.disconnect()
    process.exit(0)
  })
  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
  return server
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startServer().catch((error) => {
    console.error('MediGuide API failed to start.', error)
    process.exitCode = 1
  })
}