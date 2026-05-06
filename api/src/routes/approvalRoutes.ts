import { Router } from 'express';
import {
  getMyApprovals,
  getApprovalsToApprove,
  createApproval,
  getApprovalById,
  approveApproval,
} from '../controllers/approvalController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/my', authenticateToken, getMyApprovals);
router.get('/to-approve', authenticateToken, getApprovalsToApprove);
router.post('/', authenticateToken, createApproval);
router.get('/:id', authenticateToken, getApprovalById);
router.put('/:id/approve', authenticateToken, approveApproval);

export default router;
