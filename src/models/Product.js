const prisma = require('../database/connection');

const Product = {
  listActive() {
    return prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  },

  listAll() {
    return prisma.product.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
  },

  findManyByIds(ids) {
    return prisma.product.findMany({ where: { id: { in: ids }, isActive: true } });
  },

  findById(id) {
    return prisma.product.findUnique({ where: { id } });
  },

  create(data) {
    return prisma.product.create({ data });
  },

  update(id, data) {
    return prisma.product.update({ where: { id }, data });
  },

  remove(id) {
    return prisma.product.delete({ where: { id } });
  },

  count() {
    return prisma.product.count();
  },
};

module.exports = Product;
