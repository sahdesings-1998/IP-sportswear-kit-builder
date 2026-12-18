const mongoose = require('mongoose');

const sportSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    hasGoalkeeperOption: {
      type: Boolean,
      default: false
    },
    supportsShortsBadge: {
      type: Boolean,
      default: true
    },
    supportsBackName: {
      type: Boolean,
      default: false
    },
    parts: {
      type: [String],
      default: ['main', 'contrast', 'trim', 'shorts', 'socks', 'numberColour']
    },
    templateFront: {
      type: String,
      required: true
    },
    templateBack: {
      type: String,
      required: true
    },
    templateV: {
      type: String,
      default: ''
    },
    goalkeeperTemplateFront: {
      type: String,
      default: ''
    },
    goalkeeperTemplateBack: {
      type: String,
      default: ''
    },
    availableDesigns: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'KitDesign'
      }
    ],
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

sportSchema.index({ slug: 1, status: 1 });

module.exports = mongoose.model('Sport', sportSchema);
