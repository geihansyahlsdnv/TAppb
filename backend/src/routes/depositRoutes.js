import { Router } from 'express';
import { depositController } from '../controllers/depositController.js';

const router = Router();

router.get('/', depositController.getAll);
router.post('/', depositController.create);
router.get('/:id', depositController.getById);
router.put('/:id', depositController.update);
router.delete('/:id', depositController.remove);

export default router;
