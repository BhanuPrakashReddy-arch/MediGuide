import { Router } from 'express'
import { listNearbyCare } from '../controllers/nearbyCareController.js'

const router = Router()
router.get('/', listNearbyCare)

export default router
