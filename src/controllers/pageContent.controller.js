'use strict';
const { PageContent, Card, sequelize } = require('../models');

const cardOrder = [{ model: Card, as: 'cards' }, 'sortOrder', 'ASC'];

exports.getAll = async (req, res) => {
  try {
    const { page, isActive } = req.query;
    const where = {};
    if (page) where.page = page;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    const items = await PageContent.findAll({
      where,
      include: [{ model: Card, as: 'cards' }],
      order: [['sortOrder', 'ASC'], ['createdAt', 'ASC'], cardOrder],
    });

    return res.json({ success: true, data: items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const item = await PageContent.findByPk(req.params.id, {
      include: [{ model: Card, as: 'cards' }],
      order: [cardOrder],
    });
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, data: item });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.create = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { cards, ...sectionData } = req.body;
    const section = await PageContent.create(sectionData, { transaction: t });

    if (Array.isArray(cards) && cards.length) {
      const rows = cards.map((c) => ({ ...c, pageContentId: section.id }));
      await Card.bulkCreate(rows, { transaction: t });
    }

    await t.commit();

    const full = await PageContent.findByPk(section.id, {
      include: [{ model: Card, as: 'cards' }],
      order: [cardOrder],
    });
    return res.status(201).json({ success: true, data: full });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const section = await PageContent.findByPk(req.params.id);
    if (!section) return res.status(404).json({ success: false, message: 'Not found' });

    await section.update(req.body);

    const full = await PageContent.findByPk(section.id, {
      include: [{ model: Card, as: 'cards' }],
      order: [cardOrder],
    });
    return res.json({ success: true, data: full });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const deleted = await PageContent.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, message: 'Deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
