'use strict';
const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth.routes'));
router.use('/contact-us', require('./contactUs.routes'));
router.use('/faq', require('./faq.routes'));
router.use('/content', require('./pageContent.routes'));
router.use('/cards', require('./card.routes'));

module.exports = router;
