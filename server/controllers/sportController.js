const Sport = require('../models/Sport');
const { ApiError } = require('../middleware/errorHandler');

async function getAllSports(_req, res, next) {
  try {
    const sports = await Sport.find({ status: 'active' })
      .sort({ sortOrder: 1 })
      .select('-__v');
    return res.json({ success: true, data: sports });
  } catch (err) {
    return next(err);
  }
}

async function getSportBySlug(req, res, next) {
  try {
    const sport = await Sport.findOne({
      slug: String(req.params.slug || '').toLowerCase(),
      status: 'active'
    })
      .populate({
        path: 'availableDesigns',
        match: { status: 'active' },
        options: { sort: { sortOrder: 1 } }
      })
      .select('-__v');

    if (!sport) {
      return next(new ApiError(404, `Sport not found: ${req.params.slug}`));
    }
    return res.json({ success: true, data: sport });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAllSports, getSportBySlug };
