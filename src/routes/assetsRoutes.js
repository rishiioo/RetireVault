// assetsRoutes.js
import express from 'express';
import { listAssets, createAsset, updatePrice, getPrices } from '../controllers/assetsController.js';

const router = express.Router();

router.get('/', listAssets);
router.post('/', createAsset);
router.post('/price', updatePrice);
router.get('/:id/prices', getPrices);

export default router;
