# 🏒 HockeyTrackerPro Server

Backend server for HockeyTrackerPro with SQLite database.

## 🚀 Quick Start

### Installation

```bash
cd server
npm install
```

### Run Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Server will run on `http://localhost:3001`

## 📊 API Endpoints

### Players

- `GET /api/players` - Get all players
- `GET /api/players/:id` - Get player by ID
- `POST /api/players` - Create new player
- `PUT /api/players/:id` - Update player
- `DELETE /api/players/:id` - Delete player

### Games

- `GET /api/games` - Get all games
- `GET /api/games/:id` - Get game by ID
- `POST /api/games` - Create new game
- `PUT /api/games/:id` - Update game
- `DELETE /api/games/:id` - Delete game

### Game Actions

- `POST /api/game-actions` - Add game action
- `GET /api/game-actions/:gameId` - Get actions for a game

### Season Stats

- `GET /api/season-stats` - Get all season stats
- `POST /api/season-stats` - Update season stats

### Utility

- `GET /api/health` - Health check
- `DELETE /api/clear-all` - Clear all data
- `GET /api/export` - Export all data
- `POST /api/import` - Import data

## 🗄️ Database

- **Type:** SQLite
- **Location:** `server/hockey_tracker.db`
- **Tables:** players, games, game_actions, season_stats, settings

## 🔧 Configuration

Edit `.env` file:

```env
PORT=3001
NODE_ENV=development
```

## 📦 Deployment

### Deploy to Heroku

```bash
# Login to Heroku
heroku login

# Create app
heroku create your-app-name

# Deploy
git push heroku main
```

### Deploy to Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Deploy
railway up
```

### Deploy to Render

1. Push code to GitHub
2. Go to render.com
3. Create new Web Service
4. Connect your repository
5. Set build command: `cd server && npm install`
6. Set start command: `cd server && npm start`

## 🧪 Testing

Test the API with curl:

```bash
# Health check
curl http://localhost:3001/api/health

# Get all players
curl http://localhost:3001/api/players

# Create a player
curl -X POST http://localhost:3001/api/players \
  -H "Content-Type: application/json" \
  -d '{"id":"player1","name":"John Doe","jerseyNumber":10,"position":"C","isActive":true,"isGoalie":false}'
```

## 📝 Notes

- Database file is created automatically on first run
- All data is stored in `hockey_tracker.db`
- CORS is enabled for all origins (configure for production)
- Server automatically reconnects to database on restart
