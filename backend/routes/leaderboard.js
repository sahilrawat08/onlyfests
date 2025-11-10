const express = require('express');
const User = require('../models/User');
const LeaderboardCache = require('../models/LeaderboardCache');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Get global leaderboard
router.get('/', async (req, res) => {
  try {
    const { limit = 50, eventId } = req.query;

    // Try to get from cache if eventId provided
    if (eventId) {
      const cached = await LeaderboardCache.findOne({ eventId });
      if (cached) {
        return res.json(cached.topUsers);
      }
    }

    // Otherwise compute fresh
    const topUsers = await User.find()
      .sort({ points: -1 })
      .limit(parseInt(limit))
      .select('name points college avatarUrl');

    const leaderboard = topUsers.map((user, index) => ({
      userId: user._id,
      name: user.name,
      points: user.points,
      college: user.college,
      avatarUrl: user.avatarUrl,
      rank: index + 1
    }));

    res.json(leaderboard);
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Get user's rank
router.get('/my-rank', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Count users with more points
    const rank = await User.countDocuments({ points: { $gt: user.points } }) + 1;

    res.json({
      rank,
      points: user.points,
      userId: user._id
    });
  } catch (error) {
    console.error('Get my rank error:', error);
    res.status(500).json({ error: 'Failed to get rank' });
  }
});

module.exports = router;

