const mongoose = require('mongoose');

const uploadedAssetSchema = new mongoose.Schema(
  {
    originalFilename: {
      type: String,
      required: true
    },
    storedFilename: {
      type: String,
      required: true
    },
    storedUrl: {
      type: String,
      required: true
    },
    fileType: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      required: true
    },
    assetCategory: {
      type: String,
      enum: ['badge', 'sponsor'],
      required: true
    },
    placementSpot: {
      type: String,
      default: ''
    },
    storageProvider: {
      type: String,
      enum: ['local', 'cloudinary'],
      default: 'local'
    },
    cloudinaryPublicId: {
      type: String,
      default: ''
    },
    relatedEnquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Enquiry',
      default: null
    },
    uploadDate: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

uploadedAssetSchema.index({ relatedEnquiry: 1, assetCategory: 1 });

module.exports = mongoose.model('UploadedAsset', uploadedAssetSchema);
