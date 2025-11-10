const mongoose = require('mongoose');

const MatchSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  matchedWith: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  icebreaker: {
    type: String,
    default: ''
  },
  reason: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

MatchSchema.index({ userId: 1, eventId: 1 });
MatchSchema.index({ userId: 1, matchedWith: 1, eventId: 1 }, { unique: true });

module.exports = mongoose.model('Match', MatchSchema);

