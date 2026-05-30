'use strict';
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/pageContent.controller');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  createPageContentSchema,
  updatePageContentSchema,
} = require('../validators/pageContent.validator');

// Public read
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);

// Admin manage
router.post('/', auth, validate(createPageContentSchema), ctrl.create);
router.put('/:id', auth, validate(updatePageContentSchema), ctrl.update);
router.delete('/:id', auth, ctrl.remove);

module.exports = router;
