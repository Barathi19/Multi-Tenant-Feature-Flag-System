const mongoose = require('mongoose');

const featureFlagSchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
  },
  key: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  enabled: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

featureFlagSchema.index({ organizationId: 1, key: 1 }, { unique: true });

module.exports = mongoose.model('FeatureFlag', featureFlagSchema);
