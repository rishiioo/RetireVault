// kycRoutes.js
import express from 'express';
import { submitKYC, approveKYC, rejectKYC, getKYCStatus } from '../controllers/kycController.js';

const router = express.Router();

router.post('/submit', submitKYC);
router.get('/status', getKYCStatus);
router.post('/approve/:userId', approveKYC);
router.post('/reject/:userId', rejectKYC);

export default router;
