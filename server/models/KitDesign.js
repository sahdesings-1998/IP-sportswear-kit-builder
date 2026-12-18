const mongoose = require('mongoose');

const colourwaySchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    main: { type: String, required: true },
    contrast: { type: String, required: true },
    trim: { type: String, required: true },
    shorts: { type: String, required: true },
    socks: { type: String, default: '' },
    numberColour: { type: String, default: '#ffffff' }
  },
  { _id: false }
);

const kitDesignSchema = new mongoose.Schema(
  {
    designName: {
      type: String,
      required: true,
      trim: true
    },
    designIdentifier: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    sport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sport',
      required: true
    },
    sportSlug: {
      type: String,
      required: true,
      lowercase: true,
      index: true
    },
    collar: {
      type: String,
      enum: ['crew', 'v', 'polo'],
      default: 'crew'
    },
    goalkeeperAllowed: {
      type: Boolean,
      default: false
    },
    whites: {
      type: Boolean,
      default: false
    },
    frontImage: {
      type: String,
      required: true
    },
    backImage: {
      type: String,
      required: true
    },
    vNeckImage: {
      type: String,
      default: ''
    },
    thumbnail: {
      type: String,
      required: true
    },
    colourways: {
      type: [colourwaySchema],
      default: []
    },
    goalkeeperColourways: {
      type: [colourwaySchema],
      default: []
    },
    availableCustomizationOptions: {
      supportsBadge: { type: Boolean, default: true },
      supportsSponsors: { type: Boolean, default: true },
      maxSponsors: { type: Number, default: 6 },
      supportsBackNumber: { type: Boolean, default: true },
      supportsBackName: { type: Boolean, default: false },
      supportsShortsBadge: { type: Boolean, default: true }
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    },
    sortOrder: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

kitDesignSchema.index({ sportSlug: 1, designIdentifier: 1 }, { unique: true });
kitDesignSchema.index({ sport: 1, status: 1 });

module.exports = mongoose.model('KitDesign', kitDesignSchema);
