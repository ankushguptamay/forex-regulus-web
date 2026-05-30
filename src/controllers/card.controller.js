'use strict';
const { Op } = require('sequelize');
const { Card, PageContent } = require('../models');

const withParent = { model: PageContent, as: 'pageContent' };

exports.getAll = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = (page - 1) * limit;

    const { pageContentId, isActive, search } = req.query;
    const where = {};
    if (pageContentId) where.pageContentId = pageContentId;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (search) {
      where[Op.or] = [
        { heading: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Card.findAndCountAll({
      where,
      include: [withParent],
      order: [['pageContentId', 'ASC'], ['sortOrder', 'ASC'], ['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.json({
      success: true,
      data: rows,
      pagination: { total: count, page, limit, totalPages: Math.ceil(count / limit) },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const card = await Card.findByPk(req.params.id, { include: [withParent] });
    if (!card) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, data: card });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const section = await PageContent.findByPk(req.body.pageContentId);
    if (!section) {
      return res.status(400).json({ success: false, message: 'pageContentId does not exist' });
    }
    const card = await Card.create(req.body);
    return res.status(201).json({ success: true, data: card });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const card = await Card.findByPk(req.params.id);
    if (!card) return res.status(404).json({ success: false, message: 'Not found' });
    await card.update(req.body);
    return res.json({ success: true, data: card });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const deleted = await Card.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, message: 'Deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
