// fundingRoutes.js
import express from 'express';
import { depositRequest, depositApprove, depositComplete, withdrawalRequest, withdrawalComplete } from '../controllers/fundingController.js';

const router = express.Router();

router.post('/deposit', depositRequest);
router.post('/deposit/:id/approve', depositApprove);
router.post('/deposit/:id/complete', depositComplete);
router.post('/withdrawal', withdrawalRequest);
router.post('/withdrawal/:id/complete', withdrawalComplete);

export default router;
