const express = require('express');
const router = express.Router();
const { createFlag, listFlags, updateFlag, deleteFlag } = require('../controllers/flagController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// Require authentication and ORG_ADMIN role for all endpoints in this router
router.use(authenticate);
router.use(authorize('ORG_ADMIN'));

router.post('/', createFlag);
router.get('/', listFlags);
router.put('/:id', updateFlag);
router.delete('/:id', deleteFlag);

module.exports = router;
