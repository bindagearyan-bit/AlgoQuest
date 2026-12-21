import { Router } from 'express';
import { squadController } from '../controllers/squad.controller';
import { authGuard } from '../middlewares/authGuard';

const router = Router();

router.use(authGuard);

router.get('/me', squadController.getMySquad);
router.post('/join', squadController.joinByCode);
router.post('/leave', squadController.leaveSquad);
router.put('/name', squadController.renameSquad);
router.post('/regenerate', squadController.regenerateCode);

export default router;
