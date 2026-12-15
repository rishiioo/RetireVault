// documentRoutes.js
import express from 'express';
import { uploadDocument, downloadDocument, listDocuments } from '../controllers/documentsController.js';

const router = express.Router();

router.post('/upload', uploadDocument);
router.get('/', listDocuments);
router.get('/:id/download', downloadDocument);

export default router;
