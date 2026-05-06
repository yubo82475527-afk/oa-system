import { Request, Response } from 'express';
import prisma from '../prisma/client';

export const getMyApprovals = async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    let where: any = { user_id: req.user!.id };
    
    if (status && status !== 'all') {
      where.status = status;
    }

    const approvals = await prisma.approval.findMany({
      where,
      orderBy: { created_at: 'desc' },
    });

    res.json(approvals);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const getApprovalsToApprove = async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    
    const approvals = await prisma.approval.findMany({
      where: {
        approver_id: req.user!.id,
        ...(status && status !== 'all' ? { status } : {}),
      },
      include: {
        user: {
          select: { name: true, employee_id: true, department: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    res.json(approvals);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const createApproval = async (req: Request, res: Response) => {
  try {
    const { type, start_date, end_date, reason } = req.body;

    const admin = await prisma.user.findFirst({
      where: { role: 'admin' },
    });

    const approval = await prisma.approval.create({
      data: {
        user_id: req.user!.id,
        type,
        start_date,
        end_date,
        reason,
        current_node: '部门主管审批',
        approver_id: admin?.id,
      },
    });

    res.status(201).json(approval);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const getApprovalById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const approval = await prisma.approval.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, employee_id: true } },
      },
    });

    if (!approval) {
      return res.status(404).json({ error: '审批记录不存在' });
    }

    res.json(approval);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const approveApproval = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { approve_result, approve_note } = req.body;

    const approval = await prisma.approval.findUnique({
      where: { id },
    });

    if (!approval) {
      return res.status(404).json({ error: '审批记录不存在' });
    }

    if (approval.approver_id !== req.user!.id) {
      return res.status(403).json({ error: '您不是该审批的审批人' });
    }

    const updatedApproval = await prisma.approval.update({
      where: { id },
      data: {
        status: approve_result === 'approved' ? 'approved' : 'rejected',
        approve_result,
        approve_note,
        current_node: '已完成',
      },
    });

    res.json(updatedApproval);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};
