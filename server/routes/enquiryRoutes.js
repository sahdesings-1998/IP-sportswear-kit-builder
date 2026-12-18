const express = require('express');
const { createEnquiry, getEnquiryById } = require('../controllers/enquiryController');

const router = express.Router();

router.post('/', createEnquiry);
router.get('/:id', getEnquiryById);

module.exports = router;
