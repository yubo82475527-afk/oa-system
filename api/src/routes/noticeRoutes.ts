import { Router } from 'express';
import { getNotices, getNoticeById, createNotice } from '../controllers/noticeController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getNotices);
router.get('/:id', authenticateToken, getNoticeById);
router.post('/', authenticateToken, requireAdmin, createNotice);

export default router;
