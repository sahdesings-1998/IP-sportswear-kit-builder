const UploadedAsset = require('../models/UploadedAsset');
const { ApiError } = require('../middleware/errorHandler');
const { storeUploadedFile } = require('../services/storageService');

async function handleAssetUpload(category, req, res, next) {
  try {
    if (!req.file) {
      return next(new ApiError(400, 'Please select a PNG, JPG, or WebP image to upload.'));
    }

    const { storedUrl, storageProvider, cloudinaryPublicId } = await storeUploadedFile(
      req.file,
      category
    );

    const asset = await UploadedAsset.create({
      originalFilename: req.file.originalname,
      storedFilename: req.file.filename,
      storedUrl,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      assetCategory: category,
      placementSpot: String(req.body?.spot || (category === 'badge' ? 'leftChest' : '')),
      storageProvider,
      cloudinaryPublicId
    });

    return res.status(201).json({
      success: true,
      data: {
        _id: asset._id,
        originalFilename: asset.originalFilename,
        storedUrl: asset.storedUrl,
        fileType: asset.fileType,
        fileSize: asset.fileSize,
        assetCategory: asset.assetCategory,
        placementSpot: asset.placementSpot,
        uploadDate: asset.uploadDate
      }
    });
  } catch (err) {
    return next(err);
  }
}

const uploadBadge = (req, res, next) => handleAssetUpload('badge', req, res, next);
const uploadSponsor = (req, res, next) => handleAssetUpload('sponsor', req, res, next);

module.exports = { uploadBadge, uploadSponsor };
