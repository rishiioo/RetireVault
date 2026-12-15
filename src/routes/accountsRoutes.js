// accountsRoutes.js
import express from 'express';
import { createAccount, getAccount, closeAccount, listAccounts } from '../controllers/accountsController.js';

const router = express.Router();

router.post('/', createAccount);
router.get('/', listAccounts);
router.get('/:id', getAccount);
router.post('/:id/close', closeAccount);

export default router;
