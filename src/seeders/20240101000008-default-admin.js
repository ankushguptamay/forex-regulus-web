'use strict';
const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const email = process.env.ADMIN_EMAIL || 'admin@forexweb.com';
    const password = process.env.ADMIN_PASSWORD || 'Admin@123';
    const hash = await bcrypt.hash(password, 10);

    const [existing] = await queryInterface.sequelize.query(
      'SELECT id FROM admins WHERE email = :email LIMIT 1',
      { replacements: { email }, type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (existing) return;

    await queryInterface.bulkInsert('admins', [
      {
        name: 'Super Admin',
        email,
        password: hash,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    const email = process.env.ADMIN_EMAIL || 'admin@forexweb.com';
    await queryInterface.bulkDelete('admins', { email });
  },
};
