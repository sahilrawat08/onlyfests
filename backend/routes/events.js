const express = require('express');
const crypto = require('crypto');
const Event = require('../models/Event');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all events (public)
router.get('/', async (req, res) => {
  try {
    const { lat, lng, radius } = req.query;
    let query = { active: true };

    // Geo query if lat/lng provided
    if (lat && lng) {
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radius ? parseInt(radius) : 10000 // default 10km
        }
      };
    }

    const events = await Event.find(query)
      .populate('createdBy', 'name email')
      .sort({ startAt: 1 });

    res.json(events);
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// Create event (admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { title, description, venue, lat, lng, startAt, endAt, pointsOnCheckin } = req.body;

    if (!title || !lat || !lng || !startAt || !endAt) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const event = new Event({
      title,
      description: description || '',
      venue: venue || '',
      location: {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)]
      },
      startAt: new Date(startAt),
      endAt: new Date(endAt),
      pointsOnCheckin: pointsOnCheckin || 10,
      createdBy: req.user._id,
      active: true
    });

    // Generate QR payload after event is created (so we have _id)
    const nonce = crypto.randomBytes(16).toString('hex');
    event.qrPayload = `${event._id}|${nonce}`;

    await event.save();

    // Populate createdBy
    await event.populate('createdBy', 'name email');

    res.status(201).json(event);
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update event (admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { title, description, venue, lat, lng, startAt, endAt, pointsOnCheckin, active } = req.body;

    const updateData = {};
    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (venue !== undefined) updateData.venue = venue;
    if (lat && lng) {
      updateData.location = {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)]
      };
    }
    if (startAt) updateData.startAt = new Date(startAt);
    if (endAt) updateData.endAt = new Date(endAt);
    if (pointsOnCheckin !== undefined) updateData.pointsOnCheckin = pointsOnCheckin;
    if (active !== undefined) updateData.active = active;

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('createdBy', 'name email');

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete event (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({ message: 'Event deleted' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

module.exports = router;

