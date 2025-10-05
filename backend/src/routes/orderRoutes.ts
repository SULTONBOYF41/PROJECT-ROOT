import { Router } from 'express';
import { changeOrderStatus, dashboard, getOrder, listOrders, notifications } from '../controllers/orderController';

const router = Router();

router.get('/', listOrders);
router.get('/dashboard/summary', dashboard);
router.get('/notifications/latest', notifications);
router.get('/:id', getOrder);
router.patch('/:id/status', changeOrderStatus);

export default router;
