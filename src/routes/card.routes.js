'use strict';
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/card.controller');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { cardCreateSchema, cardUpdateSchema } = require('../validators/card.validator');

// All card routes require admin auth
router.use(auth);

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/', validate(cardCreateSchema), ctrl.create);
router.put('/:id', validate(cardUpdateSchema), ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
