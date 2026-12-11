import { Router } from 'express'
import { listHospitals } from '../controllers/hospitalController.js'

const router = Router()
router.get('/', listHospitals)
router.get('/nearby', listHospitals)

export default router