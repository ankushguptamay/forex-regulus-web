'use strict';
const Joi = require('joi');

const cardItem = Joi.object({
  heading: Joi.string().trim().min(1).max(255).required(),
  image: Joi.string().trim().max(500).allow(null, ''),
  description: Joi.string().trim().allow(null, ''),
  sortOrder: Joi.number().integer().min(0),
  isActive: Joi.boolean(),
});

const createPageContentSchema = Joi.object({
  page: Joi.string().trim().min(1).max(100).required(),
  sortHeading: Joi.string().trim().max(255).allow(null, ''),
  heading: Joi.string().trim().max(255).allow(null, ''),
  description: Joi.string().trim().allow(null, ''),
  image: Joi.string().trim().max(500).allow(null, ''),
  sortOrder: Joi.number().integer().min(0),
  isActive: Joi.boolean(),
  cards: Joi.array().items(cardItem),
});

const updatePageContentSchema = Joi.object({
  page: Joi.string().trim().min(1).max(100),
  sortHeading: Joi.string().trim().max(255).allow(null, ''),
  heading: Joi.string().trim().max(255).allow(null, ''),
  description: Joi.string().trim().allow(null, ''),
  image: Joi.string().trim().max(500).allow(null, ''),
  sortOrder: Joi.number().integer().min(0),
  isActive: Joi.boolean(),
}).min(1);

module.exports = { createPageContentSchema, updatePageContentSchema };
