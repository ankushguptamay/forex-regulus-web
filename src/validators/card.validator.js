'use strict';
const Joi = require('joi');

const cardCreateSchema = Joi.object({
  pageContentId: Joi.number().integer().required(),
  heading: Joi.string().trim().min(1).max(255).required(),
  image: Joi.string().trim().max(500).allow(null, ''),
  description: Joi.string().trim().allow(null, ''),
  sortOrder: Joi.number().integer().min(0),
  isActive: Joi.boolean(),
});

const cardUpdateSchema = cardCreateSchema
  .fork(['pageContentId', 'heading'], (s) => s.optional())
  .min(1);

module.exports = { cardCreateSchema, cardUpdateSchema };
