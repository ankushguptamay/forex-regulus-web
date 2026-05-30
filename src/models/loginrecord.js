'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class LoginRecord extends Model {
    static associate(models) {
      LoginRecord.belongsTo(models.Admin, { foreignKey: 'adminId', as: 'admin' });
    }
  }

  LoginRecord.init(
    {
      adminId: { type: DataTypes.INTEGER, allowNull: true },
      email: { type: DataTypes.STRING, allowNull: false },
      ipAddress: { type: DataTypes.STRING, allowNull: true },
      userAgent: { type: DataTypes.STRING(512), allowNull: true },
      status: { type: DataTypes.ENUM('success', 'failed'), allowNull: false },
      reason: { type: DataTypes.STRING, allowNull: true },
    },
    {
      sequelize,
      modelName: 'LoginRecord',
      tableName: 'login_records',
    }
  );

  return LoginRecord;
};
