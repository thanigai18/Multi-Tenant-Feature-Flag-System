const express = require('express');
const router = express.Router();
const { checkFlag } = require('../controllers/checkController');

router.get('/check', checkFlag);

module.exports = router;
