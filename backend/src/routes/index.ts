import { Router } from 'express';
import branchRoutes from './branchRoutes';
import orderRoutes from './orderRoutes';
import userRoutes from './userRoutes';

const router = Router();

router.use('/branches', branchRoutes);
router.use('/users', userRoutes);
router.use('/orders', orderRoutes);

export default router;
