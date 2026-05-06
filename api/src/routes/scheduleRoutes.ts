import { Router } from 'express';
import {
  getMySchedule,
  getScheduleCalendar,
  getScheduleStats,
  getAllSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  importSchedules,
} from '../controllers/scheduleController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/my', authenticateToken, getMySchedule);
router.get('/calendar', authenticateToken, getScheduleCalendar);
router.get('/stats', authenticateToken, getScheduleStats);
router.get('/all', authenticateToken, requireAdmin, getAllSchedules);
router.post('/', authenticateToken, requireAdmin, createSchedule);
router.put('/:id', authenticateToken, requireAdmin, updateSchedule);
router.delete('/:id', authenticateToken, requireAdmin, deleteSchedule);
router.post('/import', authenticateToken, requireAdmin, importSchedules);

export default router;
