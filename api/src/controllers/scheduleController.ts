import { Request, Response } from 'express';
import prisma from '../prisma/client';

export const getMySchedule = async (req: Request, res: Response) => {
  try {
    const { year, month } = req.query;
    
    const schedules = await prisma.schedule.findMany({
      where: {
        user_id: req.user!.id,
        date: {
          startsWith: `${year}-${String(month).padStart(2, '0')}`,
        },
      },
      orderBy: { date: 'asc' },
    });

    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const getScheduleCalendar = async (req: Request, res: Response) => {
  try {
    const { year, month } = req.query;
    
    const schedules = await prisma.schedule.findMany({
      where: {
        user_id: req.user!.id,
        date: {
          startsWith: `${year}-${String(month).padStart(2, '0')}`,
        },
      },
      orderBy: { date: 'asc' },
    });

    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const getScheduleStats = async (req: Request, res: Response) => {
  try {
    const { year, month } = req.query;
    
    const schedules = await prisma.schedule.findMany({
      where: {
        user_id: req.user!.id,
        date: {
          startsWith: `${year}-${String(month).padStart(2, '0')}`,
        },
      },
    });

    const totalDays = schedules.length;
    const workDays = schedules.filter(s => s.shift_type !== 'XIU' && s.shift_type !== '-').length;
    const restDays = schedules.filter(s => s.shift_type === 'XIU').length;

    const shiftCounts: Record<string, number> = { ZC: 0, BC: 0, WC: 0, XIU: 0 };
    schedules.forEach(s => {
      if (shiftCounts[s.shift_type]) {
        shiftCounts[s.shift_type]++;
      }
    });

    const attendanceRate = totalDays > 0 ? Math.round((workDays / totalDays) * 100) : 0;

    res.json({
      totalDays,
      workDays,
      restDays,
      attendanceRate,
      shiftCounts,
    });
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const createSchedule = async (req: Request, res: Response) => {
  try {
    const { user_id, date, shift_type, start_time, end_time, location, remark } = req.body;

    const schedule = await prisma.schedule.create({
      data: {
        user_id,
        date,
        shift_type,
        start_time,
        end_time,
        location,
        remark,
      },
    });

    res.status(201).json(schedule);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const updateSchedule = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { shift_type, start_time, end_time, location, remark } = req.body;

    const schedule = await prisma.schedule.update({
      where: { id },
      data: {
        shift_type,
        start_time,
        end_time,
        location,
        remark,
      },
    });

    res.json(schedule);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const deleteSchedule = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.schedule.delete({
      where: { id },
    });

    res.json({ message: '删除成功' });
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const getAllSchedules = async (req: Request, res: Response) => {
  try {
    const { year, month, department } = req.query;

    const where: any = {
      date: {
        startsWith: `${year}-${String(month).padStart(2, '0')}`,
      },
    };

    if (department && department !== 'all') {
      where.user = { department };
    }

    const schedules = await prisma.schedule.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            employee_id: true,
            department: true,
          },
        },
      },
      orderBy: [{ user_id: 'asc' }, { date: 'asc' }],
    });

    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const importSchedules = async (req: Request, res: Response) => {
  try {
    const { schedules } = req.body;
    
    const createdSchedules = await Promise.all(
      schedules.map((schedule: any) =>
        prisma.schedule.upsert({
          where: {
            id: `${schedule.user_id}-${schedule.date}`,
          },
          update: {
            shift_type: schedule.shift_type,
            start_time: schedule.start_time,
            end_time: schedule.end_time,
          },
          create: {
            id: `${schedule.user_id}-${schedule.date}`,
            user_id: schedule.user_id,
            date: schedule.date,
            shift_type: schedule.shift_type,
            start_time: schedule.start_time,
            end_time: schedule.end_time,
            location: '公司总部',
          },
        })
      )
    );

    res.json({
      success: createdSchedules.length,
      failed: 0,
    });
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};
