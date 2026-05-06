import { Request, Response } from 'express';
import prisma from '../prisma/client';

export const getNotices = async (req: Request, res: Response) => {
  try {
    const notices = await prisma.notice.findMany({
      include: {
        author: { select: { name: true } },
      },
      orderBy: { created_at: 'desc' },
    });

    res.json(notices);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const getNoticeById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const notice = await prisma.notice.findUnique({
      where: { id },
      include: {
        author: { select: { name: true } },
      },
    });

    if (!notice) {
      return res.status(404).json({ error: '公告不存在' });
    }

    res.json(notice);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const createNotice = async (req: Request, res: Response) => {
  try {
    const { title, content } = req.body;

    const notice = await prisma.notice.create({
      data: {
        title,
        content,
        author_id: req.user!.id,
      },
      include: {
        author: { select: { name: true } },
      },
    });

    res.status(201).json(notice);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};
