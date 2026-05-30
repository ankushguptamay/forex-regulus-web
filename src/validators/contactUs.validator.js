'use strict';
const Joi = require('joi');

const createContactSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().required(),
  mobileNumber: Joi.string()
    .trim()
    .pattern(/^[0-9+\-\s()]{7,15}$/)
    .required()
    .messages({ 'string.pattern.base': 'mobileNumber must be a valid phone number' }),
  city: Joi.string().trim().min(2).max(100).required(),
});

module.exports = { createContactSchema };
