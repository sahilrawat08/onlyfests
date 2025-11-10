const mongoose = require('mongoose');

const CheckinSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  checkedAt: {
    type: Date,
    default: Date.now
  },
  checkinSource: {
    type: String,
    enum: ['qr', 'manual'],
    default: 'qr'
  },
  deviceInfo: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  location: {
    type: {
      type: String,
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0] // [lng, lat]
    }
  }
});

// Prevent duplicate check-ins for same user+event
CheckinSchema.index({ userId: 1, eventId: 1 }, { unique: true });
CheckinSchema.index({ eventId: 1, checkedAt: -1 });

module.exports = mongoose.model('Checkin', CheckinSchema);

