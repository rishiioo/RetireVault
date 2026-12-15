// orderRoutes.js
import express from 'express';
import { createQuote, placeOrder, executeOrder, cancelOrder, listOrders } from '../controllers/orderController.js';

const router = express.Router();

router.post('/quote', createQuote);
router.post('/', placeOrder);
router.post('/:id/execute', executeOrder);
router.post('/:id/cancel', cancelOrder);
router.get('/', listOrders);

export default router;
