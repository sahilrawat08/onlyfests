const express = require('express');
const Match = require('../models/Match');
const User = require('../models/User');
const Event = require('../models/Event');
const { authMiddleware } = require('../middleware/authMiddleware');
const matchService = require('../services/match-service');

const router = express.Router();

// Generate matches for user at event
router.post('/generate', authMiddleware, async (req, res) => {
  try {
    const { eventId } = req.body;
    const userId = req.user._id;

    if (!eventId) {
      return res.status(400).json({ error: 'Event ID is required' });
    }

    // Verify event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Generate matches using AI service
    const matches = await matchService.generateMatches(userId, eventId);

    // Get Socket.io instance
    const io = req.app.get('io');
    io.to(`user:${userId}`).emit('match_ready', { matches });

    res.json({ matches });
  } catch (error) {
    console.error('Generate matches error:', error);
    res.status(500).json({ error: 'Failed to generate matches' });
  }
});

// Get matches for user
router.get('/:userId', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;
    const { eventId } = req.query;

    // Users can only see their own matches
    if (userId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const query = { userId };
    if (eventId) {
      query.eventId = eventId;
    }

    const matches = await Match.find(query)
      .populate('matchedWith', 'name college interests avatarUrl')
      .populate('eventId', 'title')
      .sort({ score: -1, createdAt: -1 })
      .limit(20);

    res.json(matches);
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ error: 'Failed to fetch matches' });
  }
});

module.exports = router;

