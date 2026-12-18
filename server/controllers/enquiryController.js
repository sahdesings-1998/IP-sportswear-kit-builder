const crypto = require('crypto');
const mongoose = require('mongoose');
const Enquiry = require('../models/Enquiry');
const Sport = require('../models/Sport');
const KitDesign = require('../models/KitDesign');
const UploadedAsset = require('../models/UploadedAsset');
const { ApiError } = require('../middleware/errorHandler');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

function generateReferenceCode() {
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `IP-2026-${token}`;
}

async function createEnquiry(req, res, next) {
  try {
    const body = req.body || {};
    const errors = [];

    const sportSlug = String(body.sportSlug || '').toLowerCase().trim();
    const designIdentifier = String(body.designIdentifier || '').toLowerCase().trim();

    if (!sportSlug) errors.push('Sport selection is required.');
    if (!designIdentifier) errors.push('Kit design selection is required.');

    const clubName = String(body.clubInformation?.clubName || '').trim();
    const contactName = String(body.contactInformation?.contactName || '').trim();
    const email = String(body.contactInformation?.email || '').trim().toLowerCase();
    const phone = String(body.contactInformation?.phone || '').trim();
    const estimatedQuantity = Number(body.estimatedQuantity);

    if (!clubName) errors.push('Club or team name is required.');
    if (!contactName) errors.push('Your name is required.');
    if (!email || !EMAIL_REGEX.test(email)) errors.push('Please enter a valid email address.');
    if (phone && !PHONE_REGEX.test(phone)) {
      errors.push('Phone number may only contain digits, spaces, +, -, and parentheses (7–20 characters).');
    }
    if (!Number.isInteger(estimatedQuantity) || estimatedQuantity < 1) {
      errors.push('Estimated kit quantity must be at least 1.');
    }

    const sponsorDetails = Array.isArray(body.sponsorDetails) ? body.sponsorDetails : [];
    if (sponsorDetails.length > 6) {
      errors.push('A maximum of 6 sponsors is allowed.');
    }

    if (errors.length > 0) {
      return next(new ApiError(400, errors[0], errors));
    }

    const sportDoc = await Sport.findOne({ slug: sportSlug, status: 'active' });
    if (!sportDoc) {
      return next(new ApiError(400, `Invalid sport: ${sportSlug}`));
    }

    const designDoc = await KitDesign.findOne({
      sportSlug,
      designIdentifier,
      status: 'active'
    });
    if (!designDoc) {
      return next(new ApiError(400, `Invalid design "${designIdentifier}" for sport "${sportSlug}".`));
    }

    const kitType =
      body.kitType === 'goalkeeper' && sportDoc.hasGoalkeeperOption && designDoc.goalkeeperAllowed
        ? 'goalkeeper'
        : 'outfield';

    // Collect valid uploaded asset ObjectIds to link to this enquiry
    const assetIds = [];
    if (body.badgeDetails?.assetId && mongoose.isValidObjectId(body.badgeDetails.assetId)) {
      assetIds.push(body.badgeDetails.assetId);
    }
    for (const sp of sponsorDetails) {
      if (sp.assetId && mongoose.isValidObjectId(sp.assetId)) {
        assetIds.push(sp.assetId);
      }
    }

    const enquiry = await Enquiry.create({
      referenceCode: generateReferenceCode(),
      sport: sportDoc._id,
      sportSlug,
      selectedDesign: designDoc._id,
      designIdentifier: designDoc.designIdentifier,
      designName: designDoc.designName,
      kitType,
      clubInformation: {
        clubName,
        website: String(body.clubInformation?.website || '').trim(),
        preferredClubColours: String(body.clubInformation?.preferredClubColours || '').trim()
      },
      contactInformation: {
        contactName,
        email,
        phone
      },
      estimatedQuantity,
      fit: body.fit || 'Mens',
      sizesNeeded: body.sizesNeeded || 'To confirm',
      freeOnlineClubShop: body.freeOnlineClubShop || 'Yes please',
      customColours: {
        colourwayName: body.customColours?.colourwayName || 'Own colours',
        main: body.customColours?.main || '#c8102e',
        contrast: body.customColours?.contrast || '#f7f7f5',
        trim: body.customColours?.trim || '#c8102e',
        shorts: body.customColours?.shorts || '#17181a',
        socks: body.customColours?.socks || '',
        numberColour: body.customColours?.numberColour || '#ffffff'
      },
      badgeDetails: {
        assetId: body.badgeDetails?.assetId || null,
        url: body.badgeDetails?.url || '',
        addToShorts: sportDoc.supportsShortsBadge ? Boolean(body.badgeDetails?.addToShorts) : false,
        badgeName: String(body.badgeDetails?.badgeName || '').trim(),
        placement: body.badgeDetails?.placement === 'back' ? 'back' : 'front',
        positionX: Number(body.badgeDetails?.positionX) || 0,
        positionY: Number(body.badgeDetails?.positionY) || 0,
        scale: Number(body.badgeDetails?.scale) || 1
      },
      sponsorDetails: sponsorDetails.map((sp) => ({
        spot: String(sp.spot || ''),
        spotLabel: String(sp.spotLabel || ''),
        assetId: sp.assetId || null,
        url: String(sp.url || ''),
        colourMode: ['auto', 'original', 'white', 'black'].includes(sp.colourMode)
          ? sp.colourMode
          : 'auto',
        treatment: String(sp.treatment || 'original'),
        positionX: Number(sp.positionX) || 0,
        positionY: Number(sp.positionY) || 0,
        scale: Number(sp.scale) || 1
      })),
      customizationConfiguration: {
        backNumber: String(body.customizationConfiguration?.backNumber ?? '10').trim(),
        backName: sportDoc.supportsBackName
          ? String(body.customizationConfiguration?.backName || '').trim()
          : ''
      },
      uploadedAssets: assetIds,
      additionalNotes: String(body.additionalNotes || '').trim()
    });

    if (assetIds.length > 0) {
      await UploadedAsset.updateMany(
        { _id: { $in: assetIds } },
        { $set: { relatedEnquiry: enquiry._id } }
      );
    }

    return res.status(201).json({
      success: true,
      message: 'Enquiry received. We will prepare your free mockup and quote.',
      data: enquiry
    });
  } catch (err) {
    return next(err);
  }
}

async function getEnquiryById(req, res, next) {
  try {
    const { id } = req.params;
    const query = mongoose.isValidObjectId(id)
      ? { _id: id }
      : { referenceCode: String(id).toUpperCase() };

    const enquiry = await Enquiry.findOne(query)
      .populate('sport', 'name slug')
      .populate('selectedDesign', 'designName designIdentifier thumbnail')
      .populate('uploadedAssets', 'originalFilename storedUrl assetCategory placementSpot')
      .select('-__v');

    if (!enquiry) {
      return next(new ApiError(404, `Enquiry not found: ${id}`));
    }
    return res.json({ success: true, data: enquiry });
  } catch (err) {
    return next(err);
  }
}

module.exports = { createEnquiry, getEnquiryById };
