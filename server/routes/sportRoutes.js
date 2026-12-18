const express = require('express');
const { getAllSports, getSportBySlug } = require('../controllers/sportController');

const router = express.Router();

router.get('/', getAllSports);
router.get('/:slug', getSportBySlug);

module.exports = router;
