const express = require('express');
const {
  getAllDesigns,
  getDesignById,
  getDesignsBySport
} = require('../controllers/designController');

const router = express.Router();

router.get('/', getAllDesigns);
router.get('/sport/:sportId', getDesignsBySport);
router.get('/:id', getDesignById);

module.exports = router;
