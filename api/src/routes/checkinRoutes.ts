import { Router } from 'express';
import { getTodayCheckins, createCheckin, getCheckinHistory } from '../controllers/checkinController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/today', authenticateToken, getTodayCheckins);
router.post('/', authenticateToken, createCheckin);
router.get('/history', authenticateToken, getCheckinHistory);

export default router;
