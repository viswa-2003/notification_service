const express = require('express');
const router = express.Router();
const { submitNotification, invalidateCache } = require('../controllers/notificationController');

router.post('/notifications', submitNotification);
router.post('/cache/invalidate', invalidateCache);

module.exports = router;
