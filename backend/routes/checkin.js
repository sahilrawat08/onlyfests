const express = require('express');
const Event = require('../models/Event');
const Checkin = require('../models/Checkin');
const User = require('../models/User');
const LeaderboardCache = require('../models/LeaderboardCache');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Check in to event
router.post('/:eventId', authMiddleware, async (req, res) => {
  try {
    const { eventId } = req.params;
    const { qrPayload, lat, lng } = req.body;

    // Find event
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!event.active) {
      return res.status(400).json({ error: 'Event is not active' });
    }

    // Verify QR payload
    if (qrPayload !== event.qrPayload) {
      return res.status(400).json({ error: 'Invalid QR code' });
    }

    // Check if already checked in
    const existingCheckin = await Checkin.findOne({
      userId: req.user._id,
      eventId: event._id
    });

    if (existingCheckin) {
      return res.status(400).json({ error: 'Already checked in' });
    }

    // Create check-in
    const checkin = new Checkin({
      userId: req.user._id,
      eventId: event._id,
      checkinSource: 'qr',
      deviceInfo: req.headers['user-agent'] || {},
      location: lat && lng ? {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)]
      } : undefined
    });

    await checkin.save();

    // Update user points and location
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $inc: { points: event.pointsOnCheckin },
        $set: {
          lastSeenAt: new Date(),
          ...(lat && lng && {
            'location.coordinates': [parseFloat(lng), parseFloat(lat)]
          })
        }
      },
      { new: true }
    );

    // Get Socket.io instance
    const io = req.app.get('io');

    // Emit check-in event
    io.to(`event:${eventId}`).emit('checkin', {
      userId: req.user._id,
      userName: req.user.name,
      lat: lat || null,
      lng: lng || null,
      points: user.points
    });

    // Recompute and emit leaderboard update
    const leaderboard = await recomputeLeaderboard(eventId);
    io.to('leaderboard').emit('leaderboard_update', leaderboard);

    res.json({
      success: true,
      checkin,
      newPoints: user.points,
      message: `Earned ${event.pointsOnCheckin} points!`
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ error: 'Check-in failed' });
  }
});

// Helper function to recompute leaderboard
async function recomputeLeaderboard(eventId, limit = 50) {
  try {
    // Get top users by points
    const topUsers = await User.find()
      .sort({ points: -1 })
      .limit(limit)
      .select('name points college avatarUrl');

    const leaderboardData = topUsers.map((user, index) => ({
      userId: user._id,
      name: user.name,
      points: user.points,
      college: user.college,
      avatarUrl: user.avatarUrl,
      rank: index + 1
    }));

    // Update cache
    await LeaderboardCache.findOneAndUpdate(
      { eventId },
      {
        eventId,
        topUsers: leaderboardData,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );

    return leaderboardData;
  } catch (error) {
    console.error('Recompute leaderboard error:', error);
    return [];
  }
}

// Get check-ins for an event (admin or user's own)
router.get('/event/:eventId', authMiddleware, async (req, res) => {
  try {
    const { eventId } = req.params;
    const query = { eventId };

    // Non-admins can only see their own check-ins
    if (req.user.role !== 'admin') {
      query.userId = req.user._id;
    }

    const checkins = await Checkin.find(query)
      .populate('userId', 'name email')
      .sort({ checkedAt: -1 });

    res.json(checkins);
  } catch (error) {
    console.error('Get check-ins error:', error);
    res.status(500).json({ error: 'Failed to fetch check-ins' });
  }
});

module.exports = router;

