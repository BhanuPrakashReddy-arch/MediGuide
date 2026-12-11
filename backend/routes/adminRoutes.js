import { Router } from 'express'
import { createAdminRecord, deleteAdminRecord, listAdminRecords, updateAdminRecord } from '../controllers/adminController.js'
import { requireAdminKey } from '../middleware/requireAdminKey.js'

const router = Router()
router.use(requireAdminKey)
router.get('/:entity', listAdminRecords)
router.post('/:entity', createAdminRecord)
router.patch('/:entity/:id', updateAdminRecord)
router.delete('/:entity/:id', deleteAdminRecord)

export default router