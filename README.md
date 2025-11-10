# OnlyFests - Hackathon MVP

A college fest networking platform with QR check-ins, real-time leaderboards, and AI-powered matching.

## Tech Stack

- **Frontend**: React + Vite, React Router, Socket.io Client, Leaflet
- **Backend**: Node.js + Express, Socket.io, MongoDB (Mongoose)
- **AI**: OpenAI API (optional, for enhanced matching)

## Quick Start

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
MONGODB_URI=mongodb://localhost:27017/onlyfests
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/onlyfests

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
FRONTEND_URL=http://localhost:5173
OPENAI_API_KEY=your-openai-api-key-here
```

4. Start the server:
```bash
npm run dev
# or
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend/onlyfests
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (optional, defaults are set):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

4. Start the dev server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Features

### MVP Features (Implemented)

- ✅ User authentication (register/login with JWT)
- ✅ Event CRUD (admin only)
- ✅ QR code check-in system
- ✅ Points system (awarded on check-in)
- ✅ Real-time leaderboard (Socket.io)
- ✅ Basic matching system (heuristic-based)
- ✅ Admin dashboard
- ✅ User profile

### Stretch Features (To Implement)

- 🔲 Badge/unlock system
- 🔲 Event scheduler (auto-start/end)
- 🔲 Leaflet map with heatmap
- 🔲 OpenAI-powered matching
- 🔲 QR code scanner UI component
- 🔲 Big-screen leaderboard view

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user (protected)

### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get single event
- `POST /api/events` - Create event (admin)
- `PUT /api/events/:id` - Update event (admin)
- `DELETE /api/events/:id` - Delete event (admin)

### Check-ins
- `POST /api/checkin/:eventId` - Check in to event (protected)
- `GET /api/checkin/event/:eventId` - Get check-ins for event

### Leaderboard
- `GET /api/leaderboard` - Get global leaderboard
- `GET /api/leaderboard/my-rank` - Get user's rank (protected)

### Matches
- `POST /api/matches/generate` - Generate matches for user (protected)
- `GET /api/matches/:userId` - Get matches for user (protected)

## Socket.io Events

### Client → Server
- `join` - Join rooms (leaderboard, event:{eventId}, user:{userId})

### Server → Client
- `checkin` - New check-in event (emitted to event room)
- `leaderboard_update` - Leaderboard updated (emitted to leaderboard room)
- `match_ready` - Matches generated (emitted to user room)

## Database Models

- **User**: name, email, passwordHash, college, interests, points, badges, role
- **Event**: title, description, location (GeoJSON), venue, startAt, endAt, qrPayload, pointsOnCheckin
- **Checkin**: userId, eventId, checkedAt, checkinSource, deviceInfo, location
- **Match**: userId, matchedWith, eventId, score, icebreaker, reason
- **LeaderboardCache**: eventId, topUsers, updatedAt

## Creating an Admin User

To create an admin user, you can either:
1. Manually update the user in MongoDB: `db.users.updateOne({email: "admin@example.com"}, {$set: {role: "admin"}})`
2. Or modify the registration route temporarily to set role to 'admin' for a specific email

## Next Steps for Hackathon

1. **Install dependencies** in both frontend and backend
2. **Set up MongoDB** (local or Atlas)
3. **Create .env files** with your configuration
4. **Start both servers**
5. **Create an admin user** (see above)
6. **Create an event** via admin dashboard
7. **Register test users** and test check-in flow
8. **Test real-time leaderboard** updates

## Demo Checklist

- [ ] Admin creates event with QR payload
- [ ] User registers/logs in
- [ ] User scans QR (or manually enters payload) to check in
- [ ] Points are awarded and leaderboard updates in real-time
- [ ] User views matches on profile page
- [ ] Admin dashboard shows events and QR payloads

## Notes

- QR scanner UI component is placeholder - implement actual QR scanning
- Matching is currently heuristic-based - can be enhanced with OpenAI
- Map/heatmap integration is ready but UI not implemented
- All routes are protected except public event listing

