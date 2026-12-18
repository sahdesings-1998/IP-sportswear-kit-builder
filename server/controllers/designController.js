const mongoose = require('mongoose');
const KitDesign = require('../models/KitDesign');
const Sport = require('../models/Sport');
const { ApiError } = require('../middleware/errorHandler');

async function getAllDesigns(req, res, next) {
  try {
    const filter = { status: 'active' };
    if (req.query.sport) {
      filter.sportSlug = String(req.query.sport).toLowerCase();
    }
    if (req.query.kitType === 'goalkeeper') {
      filter.goalkeeperAllowed = true;
    }

    const designs = await KitDesign.find(filter)
      .sort({ sportSlug: 1, sortOrder: 1 })
      .select('-__v');

    return res.json({ success: true, data: designs });
  } catch (err) {
    return next(err);
  }
}

async function getDesignById(req, res, next) {
  try {
    const { id } = req.params;
    const query = mongoose.isValidObjectId(id)
      ? { _id: id, status: 'active' }
      : { designIdentifier: String(id).toLowerCase(), status: 'active' };

    const design = await KitDesign.findOne(query)
      .populate('sport', 'name slug hasGoalkeeperOption supportsShortsBadge supportsBackName parts')
      .select('-__v');

    if (!design) {
      return next(new ApiError(404, `Design not found: ${id}`));
    }
    return res.json({ success: true, data: design });
  } catch (err) {
    return next(err);
  }
}

async function getDesignsBySport(req, res, next) {
  try {
    const { sportId } = req.params;
    const sportQuery = mongoose.isValidObjectId(sportId)
      ? { _id: sportId, status: 'active' }
      : { slug: String(sportId).toLowerCase(), status: 'active' };

    const sport = await Sport.findOne(sportQuery);
    if (!sport) {
      return next(new ApiError(404, `Sport not found: ${sportId}`));
    }

    const filter = { sport: sport._id, status: 'active' };
    if (req.query.kitType === 'goalkeeper') {
      filter.goalkeeperAllowed = true;
    }

    const designs = await KitDesign.find(filter)
      .sort({ sortOrder: 1 })
      .select('-__v');

    return res.json({ success: true, sport, data: designs });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAllDesigns, getDesignById, getDesignsBySport };
