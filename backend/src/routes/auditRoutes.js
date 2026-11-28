import { Router } from 'express';
import { auditController } from '../controllers/auditController.js';

const router = Router();

router.get('/', auditController.getAll);
router.post('/', auditController.create);
router.get('/:id', auditController.getById);
router.put('/:id', auditController.update);
router.delete('/:id', auditController.remove);

export default router;
