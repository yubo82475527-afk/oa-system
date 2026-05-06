import { Request, Response } from 'express';
import prisma from '../prisma/client';

export const getUsers = async (req: Request, res: Response) => {
  try {
    const { department } = req.query;

    const users = await prisma.user.findMany({
      where: {
        ...(department && department !== 'all' ? { department } : {}),
      },
      select: {
        id: true,
        name: true,
        employee_id: true,
        department: true,
        position: true,
        avatar: true,
      },
      orderBy: { name: 'asc' },
    });

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        employee_id: true,
        department: true,
        position: true,
        phone: true,
        avatar: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, employee_id, department, position, phone, role = 'employee' } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { employee_id },
    });

    if (existingUser) {
      return res.status(400).json({ error: '工号已存在' });
    }

    const user = await prisma.user.create({
      data: {
        name,
        employee_id,
        department,
        position,
        phone,
        role,
        password: '',
      },
    });

    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ error: '服务器内部错误' });
  }
};
