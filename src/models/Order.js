const prisma = require('../database/connection');

const userSelect = {
  id: true,
  telegramId: true,
  firstName: true,
  lastName: true,
  username: true,
  phone: true,
  language: true,
};

const Order = {
  create(data) {
    return prisma.order.create({ data, include: { user: { select: userSelect } } });
  },

  listByUser(userId, take = 30) {
    return prisma.order.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take });
  },

  async listForAdmin({ status, search, page = 1, pageSize = 30 }) {
    const where = {};
    if (status && status !== 'all') where.status = status;
    if (search) {
      const id = Number(search.replace('#', ''));
      where.OR = [
        { phone: { contains: search } },
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        ...(Number.isInteger(id) && id > 0 ? [{ id }] : []),
      ];
    }
    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { user: { select: userSelect } },
      }),
      prisma.order.count({ where }),
    ]);
    return { items, total, page, pageSize };
  },

  findById(id) {
    return prisma.order.findUnique({ where: { id }, include: { user: { select: userSelect } } });
  },

  update(id, data) {
    return prisma.order.update({ where: { id }, data, include: { user: { select: userSelect } } });
  },

  since(date) {
    return prisma.order.findMany({
      where: date ? { createdAt: { gte: date } } : {},
      orderBy: { createdAt: 'asc' },
      include: { user: { select: { id: true, firstName: true, phone: true } } },
    });
  },

  firstOrderDates() {
    return prisma.order.groupBy({
      by: ['userId'],
      where: { status: { not: 'cancelled' } },
      _min: { createdAt: true },
    });
  },

  latestId() {
    return prisma.order.aggregate({ _max: { id: true } });
  },
};

module.exports = Order;
