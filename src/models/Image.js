const prisma = require('../database/connection');

const Image = {
  create(mime, data) {
    return prisma.image.create({ data: { mime, data }, select: { id: true } });
  },

  findById(id) {
    return prisma.image.findUnique({ where: { id } });
  },

  remove(id) {
    return prisma.image.delete({ where: { id } }).catch(() => null);
  },
};

module.exports = Image;
