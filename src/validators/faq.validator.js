'use strict';
const Joi = require('joi');

const createFaqSchema = Joi.object({
  question: Joi.string().trim().min(5).max(500).required(),
  answer: Joi.string().trim().min(2).required(),
  category: Joi.string().trim().max(100).allow(null, ''),
  isActive: Joi.boolean(),
  sortOrder: Joi.number().integer().min(0),
});

const updateFaqSchema = Joi.object({
  question: Joi.string().trim().min(5).max(500),
  answer: Joi.string().trim().min(2),
  category: Joi.string().trim().max(100).allow(null, ''),
  isActive: Joi.boolean(),
  sortOrder: Joi.number().integer().min(0),
}).min(1);

module.exports = { createFaqSchema, updateFaqSchema };
