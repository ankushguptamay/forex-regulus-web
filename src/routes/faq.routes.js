'use strict';
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/faq.controller');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { createFaqSchema, updateFaqSchema } = require('../validators/faq.validator');

// Public read
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);

// Admin manage
router.post('/', auth, validate(createFaqSchema), ctrl.create);
router.put('/:id', auth, validate(updateFaqSchema), ctrl.update);
router.delete('/:id', auth, ctrl.remove);

module.exports = router;
