import { Request, Response } from 'express';
import prisma from '../prisma/client';

export const getTodayCheckins = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    const checkins = await prisma.checkin.findMany({
      where: {
        user_id: req.user!.id,
        checkin_time: {
          gte: new Date(todayStr),
          lt: new Date(todayStr + 'T23:59:59'),
        },
      },
      orderBy: { checkin_time: 'desc' },
    });

    res.json(checkins);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const createCheckin = async (req: Request, res: Response) => {
  try {
    const { type, location, photo_url } = req.body;

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    const existingCheckin = await prisma.checkin.findFirst({
      where: {
        user_id: req.user!.id,
        type,
        checkin_time: {
          gte: new Date(todayStr),
          lt: new Date(todayStr + 'T23:59:59'),
        },
      },
    });

    if (existingCheckin) {
      return res.status(400).json({ error: '今日该类型打卡已存在' });
    }

    const schedule = await prisma.schedule.findFirst({
      where: {
        user_id: req.user!.id,
        date: todayStr,
      },
    });

    let status = 'normal';
    if (schedule) {
      const checkinTime = new Date();
      const [hours, minutes] = schedule.start_time.split(':').map(Number);
      const scheduleTime = new Date();
      scheduleTime.setHours(hours, minutes, 0, 0);

      if (type === 'work' && checkinTime > scheduleTime) {
        const diffMinutes = (checkinTime.getTime() - scheduleTime.getTime()) / 60000;
        if (diffMinutes > 30) {
          status = 'late';
        }
      }
    }

    const checkin = await prisma.checkin.create({
      data: {
        user_id: req.user!.id,
        type,
        checkin_time: new Date(),
        location,
        photo_url,
        status,
      },
    });

    res.status(201).json(checkin);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const getCheckinHistory = async (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;

    const checkins = await prisma.checkin.findMany({
      where: { user_id: req.user!.id },
      orderBy: { checkin_time: 'desc' },
      skip: (Number(page) - 1) * Number(pageSize),
      take: Number(pageSize),
    });

    const total = await prisma.checkin.count({
      where: { user_id: req.user!.id },
    });

    res.json({
      checkins,
      total,
      page: Number(page),
      pageSize: Number(pageSize),
    });
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};
