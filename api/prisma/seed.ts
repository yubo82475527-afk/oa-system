import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('123456', 10);

  const users = await Promise.all([
    prisma.user.upsert({
      where: { employee_id: 'E001' },
      update: {},
      create: {
        name: '张三',
        employee_id: 'E001',
        department: '客服部',
        position: '客服专员',
        phone: '13800138000',
        role: 'employee',
        password,
      },
    }),
    prisma.user.upsert({
      where: { employee_id: 'E002' },
      update: {},
      create: {
        name: '李四',
        employee_id: 'E002',
        department: '客服部',
        position: '客服主管',
        phone: '13800138001',
        role: 'admin',
        password,
      },
    }),
    prisma.user.upsert({
      where: { employee_id: 'E003' },
      update: {},
      create: {
        name: '王五',
        employee_id: 'E003',
        department: '技术部',
        position: '前端开发',
        phone: '13800138002',
        role: 'employee',
        password,
      },
    }),
    prisma.user.upsert({
      where: { employee_id: 'E004' },
      update: {},
      create: {
        name: '赵六',
        employee_id: 'E004',
        department: '技术部',
        position: '后端开发',
        phone: '13800138003',
        role: 'employee',
        password,
      },
    }),
  ]);

  console.log(`Created ${users.length} users`);

  const userIds = users.map(u => u.id);
  const shiftTypes: ('ZC' | 'BC' | 'WC' | 'XIU')[] = ['ZC', 'BC', 'WC', 'XIU'];
  const shiftInfoMap: Record<string, { start: string; end: string }> = {
    ZC: { start: '08:00', end: '17:00' },
    BC: { start: '12:00', end: '21:00' },
    WC: { start: '21:00', end: '06:00' },
    XIU: { start: '', end: '' },
  };

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const startOfMonth = new Date(year, month, 1);
  const endOfMonth = new Date(year, month + 1, 0);

  let scheduleCount = 0;
  for (const userId of userIds) {
    const date = new Date(startOfMonth);
    while (date <= endOfMonth) {
      const dateStr = date.toISOString().split('T')[0];
      const dayOfWeek = date.getDay();
      const monthStr = String(date.getMonth() + 1).padStart(2, '0');
      const dayStr = String(date.getDate()).padStart(2, '0');

      let shiftType: 'ZC' | 'BC' | 'WC' | 'XIU';
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        shiftType = Math.random() > 0.7 ? ['ZC', 'BC', 'WC'][Math.floor(Math.random() * 3)] as 'ZC' | 'BC' | 'WC' : 'XIU';
      } else {
        shiftType = shiftTypes[Math.floor(Math.random() * 4)];
      }

      const shiftInfo = shiftInfoMap[shiftType];
      const scheduleId = `${userId}-${dateStr}`;

      await prisma.schedule.upsert({
        where: { id: scheduleId },
        update: {},
        create: {
          id: scheduleId,
          user_id: userId,
          date: dateStr,
          shift_type: shiftType,
          start_time: shiftInfo.start,
          end_time: shiftInfo.end,
          location: '公司总部',
          remark: '',
        },
      });
      scheduleCount++;

      date.setDate(date.getDate() + 1);
    }
  }

  console.log(`Created ${scheduleCount} schedules`);

  await prisma.approval.upsert({
    where: { id: 'approval-1' },
    update: {},
    create: {
      id: 'approval-1',
      user_id: userIds[0],
      type: '请假',
      status: 'pending',
      start_date: `${year}-${String(month + 1).padStart(2, '0')}-15`,
      end_date: `${year}-${String(month + 1).padStart(2, '0')}-16`,
      reason: '家中有事',
      current_node: '部门主管审批',
      approver_id: userIds[1],
    },
  });

  await prisma.approval.upsert({
    where: { id: 'approval-2' },
    update: {},
    create: {
      id: 'approval-2',
      user_id: userIds[0],
      type: '加班',
      status: 'approved',
      start_date: `${year}-${String(month + 1).padStart(2, '0')}-08`,
      end_date: `${year}-${String(month + 1).padStart(2, '0')}-08`,
      reason: '项目紧急',
      current_node: '已完成',
      approver_id: userIds[1],
      approve_result: 'approved',
      approve_note: '同意加班',
    },
  });

  await prisma.approval.upsert({
    where: { id: 'approval-3' },
    update: {},
    create: {
      id: 'approval-3',
      user_id: userIds[2],
      type: '请假',
      status: 'pending',
      start_date: `${year}-${String(month + 1).padStart(2, '0')}-18`,
      end_date: `${year}-${String(month + 1).padStart(2, '0')}-20`,
      reason: '探亲',
      current_node: '部门主管审批',
      approver_id: userIds[1],
    },
  });

  await prisma.approval.upsert({
    where: { id: 'approval-4' },
    update: {},
    create: {
      id: 'approval-4',
      user_id: userIds[3],
      type: '补卡',
      status: 'rejected',
      start_date: `${year}-${String(month + 1).padStart(2, '0')}-05`,
      end_date: `${year}-${String(month + 1).padStart(2, '0')}-05`,
      reason: '忘记打卡',
      current_node: '已完成',
      approver_id: userIds[1],
      approve_result: 'rejected',
      approve_note: '理由不充分',
    },
  });

  console.log('Created 4 approvals');

  const todayStr = today.toISOString().split('T')[0];
  await prisma.checkin.upsert({
    where: { id: 'checkin-1' },
    update: {},
    create: {
      id: 'checkin-1',
      user_id: userIds[0],
      type: 'work',
      checkin_time: new Date(`${todayStr}T08:03:00`),
      location: 'XX大厦',
      status: 'normal',
    },
  });

  await prisma.checkin.upsert({
    where: { id: 'checkin-2' },
    update: {},
    create: {
      id: 'checkin-2',
      user_id: userIds[0],
      type: 'off',
      checkin_time: new Date(`${todayStr}T17:05:00`),
      location: 'XX大厦',
      status: 'normal',
    },
  });

  console.log('Created 2 checkins');

  await prisma.notice.upsert({
    where: { id: 'notice-1' },
    update: {},
    create: {
      id: 'notice-1',
      title: '春节放假通知',
      content: '根据国家法定节假日安排，春节放假时间为2024年2月10日至2月17日，共8天。请各部门做好工作安排。',
      author_id: userIds[1],
    },
  });

  await prisma.notice.upsert({
    where: { id: 'notice-2' },
    update: {},
    create: {
      id: 'notice-2',
      title: '新员工培训安排',
      content: '本周周五下午2点在会议室A进行新员工培训，请相关人员准时参加。',
      author_id: userIds[1],
    },
  });

  await prisma.notice.upsert({
    where: { id: 'notice-3' },
    update: {},
    create: {
      id: 'notice-3',
      title: '办公区域调整通知',
      content: '因公司发展需要，办公区域将进行调整，请各部门于本周三前完成搬迁工作。',
      author_id: userIds[1],
    },
  });

  console.log('Created 3 notices');
  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
