const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: [true, 'imageUrl is required'],
      trim: true,
    },
    emotion: {
      type: String,
      required: [true, 'emotion is required'],
      trim: true,
      maxlength: 40,
    },
    caption: {
      type: String,
      required: [true, 'caption is required'],
      trim: true,
      maxlength: 280,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

module.exports = mongoose.model('Photo', photoSchema);
