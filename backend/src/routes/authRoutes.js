const express = require('express');
const router = express.Router();
const { register, login, superLogin } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.post('/super-login', superLogin);

module.exports = router;
