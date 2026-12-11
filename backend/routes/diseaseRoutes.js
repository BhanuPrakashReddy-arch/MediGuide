import { Router } from 'express'
import { getDisease, listDiseases } from '../controllers/diseaseController.js'

const router = Router()
router.get('/', listDiseases)
router.get('/:slug', getDisease)

export default router