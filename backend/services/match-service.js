const User = require('../models/User');
const Event = require('../models/Event');
const Checkin = require('../models/Checkin');
const Match = require('../models/Match');

// Simple heuristic-based matching (can be enhanced with OpenAI later)
async function generateMatches(userId, eventId, limit = 3) {
  try {
    // Get current user
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Get event
    const event = await Event.findById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    // Get users who checked in to the same event
    const checkins = await Checkin.find({ eventId })
      .select('userId')
      .populate('userId');

    const candidateUserIds = checkins
      .map(c => c.userId)
      .filter(u => u && u._id.toString() !== userId.toString())
      .map(u => u._id);

    if (candidateUserIds.length === 0) {
      return [];
    }

    // Get candidate users
    const candidates = await User.find({
      _id: { $in: candidateUserIds }
    }).select('name college interests avatarUrl');

    // Score candidates
    const scoredMatches = candidates.map(candidate => {
      let score = 0;
      const reasons = [];

      // Interest overlap
      const userInterests = user.interests || [];
      const candidateInterests = candidate.interests || [];
      const commonInterests = userInterests.filter(i => candidateInterests.includes(i));
      
      if (commonInterests.length > 0) {
        score += commonInterests.length * 20;
        reasons.push(`Shared interests: ${commonInterests.join(', ')}`);
      }

      // Different college (encourages networking)
      if (user.college && candidate.college && user.college !== candidate.college) {
        score += 15;
        reasons.push('Different college - great for networking!');
      }

      // Both have interests
      if (candidateInterests.length > 0) {
        score += 10;
      }

      // Generate simple icebreaker
      let icebreaker = '';
      if (commonInterests.length > 0) {
        icebreaker = `Hey! I see you're into ${commonInterests[0]}. Want to chat about it?`;
      } else if (candidateInterests.length > 0) {
        icebreaker = `Hi! I noticed you're interested in ${candidateInterests[0]}. Tell me more!`;
      } else {
        icebreaker = `Hey! Great to meet you at ${event.title}. What brings you here?`;
      }

      return {
        candidateId: candidate._id,
        candidate,
        score,
        reason: reasons.join('; ') || 'Potential match',
        icebreaker
      };
    });

    // Sort by score and take top N
    const topMatches = scoredMatches
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    // Save matches to database
    const savedMatches = await Promise.all(
      topMatches.map(async (match) => {
        // Check if match already exists
        const existing = await Match.findOne({
          userId,
          matchedWith: match.candidateId,
          eventId
        });

        if (existing) {
          // Update existing match
          existing.score = match.score;
          existing.icebreaker = match.icebreaker;
          existing.reason = match.reason;
          await existing.save();
          return existing;
        } else {
          // Create new match
          const newMatch = new Match({
            userId,
            matchedWith: match.candidateId,
            eventId,
            score: match.score,
            icebreaker: match.icebreaker,
            reason: match.reason
          });
          await newMatch.save();
          return newMatch;
        }
      })
    );

    // Populate matchedWith
    await Match.populate(savedMatches, {
      path: 'matchedWith',
      select: 'name college interests avatarUrl'
    });

    return savedMatches;
  } catch (error) {
    console.error('Generate matches error:', error);
    throw error;
  }
}

module.exports = {
  generateMatches
};

