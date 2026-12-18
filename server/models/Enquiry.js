const mongoose = require('mongoose');

const sponsorDetailSchema = new mongoose.Schema(
  {
    spot: { type: String, required: true },
    spotLabel: { type: String, default: '' },
    assetId: { type: mongoose.Schema.Types.ObjectId, ref: 'UploadedAsset', default: null },
    url: { type: String, default: '' },
    colourMode: {
      type: String,
      enum: ['auto', 'original', 'white', 'black'],
      default: 'auto'
    },
    treatment: { type: String, default: 'original' },
    positionX: { type: Number, default: 0 },
    positionY: { type: Number, default: 0 },
    scale: { type: Number, default: 1 }
  },
  { _id: false }
);

const enquirySchema = new mongoose.Schema(
  {
    referenceCode: {
      type: String,
      unique: true,
      required: true
    },
    sport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sport',
      required: true
    },
    sportSlug: {
      type: String,
      required: true,
      lowercase: true
    },
    selectedDesign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'KitDesign',
      required: true
    },
    designIdentifier: {
      type: String,
      required: true
    },
    designName: {
      type: String,
      required: true
    },
    kitType: {
      type: String,
      enum: ['outfield', 'goalkeeper'],
      default: 'outfield'
    },
    clubInformation: {
      clubName: { type: String, required: true, trim: true },
      website: { type: String, trim: true, default: '' },
      preferredClubColours: { type: String, trim: true, default: '' }
    },
    contactInformation: {
      contactName: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      phone: { type: String, trim: true, default: '' }
    },
    estimatedQuantity: {
      type: Number,
      required: true,
      min: 1
    },
    fit: {
      type: String,
      enum: ['Mens', 'Ladies', 'Kids', 'A mix'],
      default: 'Mens'
    },
    sizesNeeded: {
      type: String,
      enum: ['To confirm', 'Kids sizes', 'Adult sizes', 'Kids and adult'],
      default: 'To confirm'
    },
    freeOnlineClubShop: {
      type: String,
      enum: ['Yes please', 'Not now'],
      default: 'Yes please'
    },
    customColours: {
      colourwayName: { type: String, default: 'Own colours' },
      main: { type: String, required: true },
      contrast: { type: String, required: true },
      trim: { type: String, required: true },
      shorts: { type: String, required: true },
      socks: { type: String, default: '' },
      numberColour: { type: String, default: '#ffffff' }
    },
    badgeDetails: {
      assetId: { type: mongoose.Schema.Types.ObjectId, ref: 'UploadedAsset', default: null },
      url: { type: String, default: '' },
      addToShorts: { type: Boolean, default: false },
      badgeName: { type: String, trim: true, default: '' },
      placement: { type: String, enum: ['front', 'back'], default: 'front' },
      positionX: { type: Number, default: 0 },
      positionY: { type: Number, default: 0 },
      scale: { type: Number, default: 1 }
    },
    sponsorDetails: {
      type: [sponsorDetailSchema],
      validate: {
        validator: (arr) => arr.length <= 6,
        message: 'A maximum of 6 sponsors is allowed per kit.'
      },
      default: []
    },
    customizationConfiguration: {
      backNumber: { type: String, trim: true, default: '10' },
      backName: { type: String, trim: true, default: '' }
    },
    uploadedAssets: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'UploadedAsset'
      }
    ],
    additionalNotes: {
      type: String,
      trim: true,
      default: ''
    },
    submissionDate: {
      type: Date,
      default: Date.now
    },
    enquiryStatus: {
      type: String,
      enum: ['new', 'reviewed', 'quoted', 'archived'],
      default: 'new'
    }
  },
  { timestamps: true }
);

enquirySchema.index({ sportSlug: 1, submissionDate: -1 });
enquirySchema.index({ 'contactInformation.email': 1 });

module.exports = mongoose.model('Enquiry', enquirySchema);
