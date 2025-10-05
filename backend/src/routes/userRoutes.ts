import { Router } from 'express';
import { getUser, listUsers } from '../controllers/userController';

const router = Router();

router.get('/', listUsers);
router.get('/:id', getUser);

export default router;
