// supportRoutes.js
import express from 'express';
import { createTicket, listTickets, getTicket, addMessage } from '../controllers/supportController.js';

const router = express.Router();

router.post('/', createTicket);
router.get('/', listTickets);
router.get('/:id', getTicket);
router.post('/:id/message', addMessage);

export default router;
