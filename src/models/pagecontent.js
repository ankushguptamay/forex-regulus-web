'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class PageContent extends Model {
    static associate(models) {
      PageContent.hasMany(models.Card, {
        foreignKey: 'pageContentId',
        as: 'cards',
        onDelete: 'CASCADE',
        hooks: true,
      });
    }
  }

  PageContent.init(
    {
      page: { type: DataTypes.STRING, allowNull: false },
      sortHeading: { type: DataTypes.STRING, allowNull: true },
      heading: { type: DataTypes.STRING, allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      image: { type: DataTypes.STRING, allowNull: true },
      sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      sequelize,
      modelName: 'PageContent',
      tableName: 'page_contents',
    }
  );

  return PageContent;
};
