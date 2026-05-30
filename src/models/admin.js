'use strict';
const { Model } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  class Admin extends Model {
    static associate(models) {
      Admin.hasMany(models.Session, { foreignKey: 'adminId', as: 'sessions' });
      Admin.hasMany(models.LoginRecord, { foreignKey: 'adminId', as: 'loginRecords' });
    }

    async comparePassword(plain) {
      return bcrypt.compare(plain, this.password);
    }
  }

  Admin.init(
    {
      name: { type: DataTypes.STRING, allowNull: false },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password: { type: DataTypes.STRING, allowNull: false },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      sequelize,
      modelName: 'Admin',
      tableName: 'admins',
      defaultScope: { attributes: { exclude: ['password'] } },
      scopes: { withPassword: {} },
      hooks: {
        beforeCreate: async (admin) => {
          if (admin.password) admin.password = await bcrypt.hash(admin.password, 10);
        },
        beforeUpdate: async (admin) => {
          if (admin.changed('password')) admin.password = await bcrypt.hash(admin.password, 10);
        },
      },
    }
  );

  return Admin;
};
