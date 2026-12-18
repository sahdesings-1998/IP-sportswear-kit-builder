const express = require('express');
const { uploadMiddleware } = require('../middleware/upload');
const { uploadBadge, uploadSponsor } = require('../controllers/uploadController');

const router = express.Router();

router.post('/badge', uploadMiddleware.single('file'), uploadBadge);
router.post('/sponsor', uploadMiddleware.single('file'), uploadSponsor);

module.exports = router;
