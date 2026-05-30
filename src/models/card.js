'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Card extends Model {
    static associate(models) {
      Card.belongsTo(models.PageContent, { foreignKey: 'pageContentId', as: 'pageContent' });
    }
  }

  Card.init(
    {
      pageContentId: { type: DataTypes.INTEGER, allowNull: true },
      heading: { type: DataTypes.STRING, allowNull: false },
      image: { type: DataTypes.STRING, allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      sequelize,
      modelName: 'Card',
      tableName: 'cards',
    }
  );

  return Card;
};
