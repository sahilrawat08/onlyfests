const mongoose = require('mongoose');

const LeaderboardCacheSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  topUsers: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    points: Number,
    rank: Number
  }],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

LeaderboardCacheSchema.index({ eventId: 1 }, { unique: true });

module.exports = mongoose.model('LeaderboardCache', LeaderboardCacheSchema);

