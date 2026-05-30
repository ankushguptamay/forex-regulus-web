'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Session extends Model {
    static associate(models) {
      Session.belongsTo(models.Admin, { foreignKey: 'adminId', as: 'admin' });
    }
  }

  Session.init(
    {
      adminId: { type: DataTypes.INTEGER, allowNull: false },
      refreshTokenHash: { type: DataTypes.STRING, allowNull: true },
      userAgent: { type: DataTypes.STRING(512), allowNull: true },
      ipAddress: { type: DataTypes.STRING, allowNull: true },
      expiresAt: { type: DataTypes.DATE, allowNull: false },
      revokedAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      modelName: 'Session',
      tableName: 'sessions',
      // hide the token hash by default; read it explicitly via .scope('withToken')
      defaultScope: { attributes: { exclude: ['refreshTokenHash'] } },
      scopes: { withToken: {} },
    }
  );

  return Session;
};
