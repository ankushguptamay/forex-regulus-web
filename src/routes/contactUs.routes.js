'use strict';
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/contactUs.controller');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { createContactSchema } = require('../validators/contactUs.validator');

// Public
router.post('/', validate(createContactSchema), ctrl.create);

// Admin only
router.get('/', auth, ctrl.getAll);
router.get('/:id', auth, ctrl.getById);
router.patch('/:id/read', auth, ctrl.markRead);
router.delete('/:id', auth, ctrl.remove);

module.exports = router;
