const express = require('express');
const router = express.Router();
const { createOrg, listOrgs, deleteOrg } = require('../controllers/orgController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.post('/', authenticate, authorize('SUPER_ADMIN'), createOrg);
router.get('/', authenticate, authorize('SUPER_ADMIN'), listOrgs);
router.delete('/:id', authenticate, authorize('SUPER_ADMIN'), deleteOrg);

module.exports = router;
