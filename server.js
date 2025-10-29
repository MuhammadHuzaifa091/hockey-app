const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database setup
const dbPath = path.join(__dirname, 'hockey_tracker.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error opening database:', err.message);
  } else {
    console.log('✅ Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  db.serialize(() => {
    // Players table
    db.run(`
      CREATE TABLE IF NOT EXISTS players (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        jerseyNumber INTEGER NOT NULL,
        position TEXT NOT NULL,
        isActive INTEGER NOT NULL DEFAULT 1,
        isGoalie INTEGER NOT NULL DEFAULT 0,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Games table
    db.run(`
      CREATE TABLE IF NOT EXISTS games (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        opponent TEXT NOT NULL,
        location TEXT NOT NULL,
        ourScore INTEGER NOT NULL DEFAULT 0,
        opponentScore INTEGER NOT NULL DEFAULT 0,
        period INTEGER NOT NULL DEFAULT 1,
        isComplete INTEGER NOT NULL DEFAULT 0,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Game actions table
    db.run(`
      CREATE TABLE IF NOT EXISTS game_actions (
        id TEXT PRIMARY KEY,
        gameId TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        type TEXT NOT NULL,
        playerId TEXT,
        goalieId TEXT,
        actionType TEXT NOT NULL,
        actionData TEXT,
        FOREIGN KEY (gameId) REFERENCES games(id) ON DELETE CASCADE,
        FOREIGN KEY (playerId) REFERENCES players(id) ON DELETE CASCADE,
        FOREIGN KEY (goalieId) REFERENCES players(id) ON DELETE CASCADE
      )
    `);

    // Season stats table
    db.run(`
      CREATE TABLE IF NOT EXISTS season_stats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        playerId TEXT NOT NULL,
        goals INTEGER DEFAULT 0,
        assists INTEGER DEFAULT 0,
        shots INTEGER DEFAULT 0,
        hitsFor INTEGER DEFAULT 0,
        hitsAgainst INTEGER DEFAULT 0,
        pim INTEGER DEFAULT 0,
        faceoffsWon INTEGER DEFAULT 0,
        faceoffsLost INTEGER DEFAULT 0,
        plusMinus INTEGER DEFAULT 0,
        ppg INTEGER DEFAULT 0,
        shg INTEGER DEFAULT 0,
        ppga INTEGER DEFAULT 0,
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (playerId) REFERENCES players(id) ON DELETE CASCADE,
        UNIQUE(playerId)
      )
    `);

    // Settings table
    db.run(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT,
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('✅ Database tables initialized');
  });
}

// ==================== PLAYERS API ====================

// Get all players
app.get('/api/players', (req, res) => {
  db.all('SELECT * FROM players ORDER BY jerseyNumber', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({
      success: true,
      data: rows.map(row => ({
        ...row,
        isActive: row.isActive === 1,
        isGoalie: row.isGoalie === 1
      }))
    });
  });
});

// Get player by ID
app.get('/api/players/:id', (req, res) => {
  db.get('SELECT * FROM players WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Player not found' });
      return;
    }
    res.json({
      success: true,
      data: {
        ...row,
        isActive: row.isActive === 1,
        isGoalie: row.isGoalie === 1
      }
    });
  });
});

// Create player
app.post('/api/players', (req, res) => {
  const { id, name, jerseyNumber, position, isActive, isGoalie } = req.body;
  
  db.run(
    `INSERT INTO players (id, name, jerseyNumber, position, isActive, isGoalie) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, name, jerseyNumber, position, isActive ? 1 : 0, isGoalie ? 1 : 0],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        success: true,
        message: 'Player created successfully',
        id: id
      });
    }
  );
});

// Update player
app.put('/api/players/:id', (req, res) => {
  const { name, jerseyNumber, position, isActive, isGoalie } = req.body;
  
  db.run(
    `UPDATE players 
     SET name = ?, jerseyNumber = ?, position = ?, isActive = ?, isGoalie = ?, updatedAt = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [name, jerseyNumber, position, isActive ? 1 : 0, isGoalie ? 1 : 0, req.params.id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        success: true,
        message: 'Player updated successfully',
        changes: this.changes
      });
    }
  );
});

// Delete player
app.delete('/api/players/:id', (req, res) => {
  db.run('DELETE FROM players WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({
      success: true,
      message: 'Player deleted successfully',
      changes: this.changes
    });
  });
});

// ==================== GAMES API ====================

// Get all games
app.get('/api/games', (req, res) => {
  db.all('SELECT * FROM games ORDER BY date DESC', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    // Get game actions for each game
    const gamesWithActions = [];
    let processed = 0;
    
    if (rows.length === 0) {
      res.json({ success: true, data: [] });
      return;
    }
    
    rows.forEach(game => {
      db.all(
        'SELECT * FROM game_actions WHERE gameId = ? ORDER BY timestamp',
        [game.id],
        (err, actions) => {
          gamesWithActions.push({
            ...game,
            isComplete: game.isComplete === 1,
            gameActions: actions || []
          });
          
          processed++;
          if (processed === rows.length) {
            res.json({ success: true, data: gamesWithActions });
          }
        }
      );
    });
  });
});

// Get game by ID
app.get('/api/games/:id', (req, res) => {
  db.get('SELECT * FROM games WHERE id = ?', [req.params.id], (err, game) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!game) {
      res.status(404).json({ error: 'Game not found' });
      return;
    }
    
    // Get game actions
    db.all(
      'SELECT * FROM game_actions WHERE gameId = ? ORDER BY timestamp',
      [game.id],
      (err, actions) => {
        res.json({
          success: true,
          data: {
            ...game,
            isComplete: game.isComplete === 1,
            gameActions: actions || []
          }
        });
      }
    );
  });
});

// Create game
app.post('/api/games', (req, res) => {
  const { id, date, opponent, location, ourScore, opponentScore, period, isComplete } = req.body;
  
  db.run(
    `INSERT INTO games (id, date, opponent, location, ourScore, opponentScore, period, isComplete) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, date, opponent, location, ourScore || 0, opponentScore || 0, period || 1, isComplete ? 1 : 0],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        success: true,
        message: 'Game created successfully',
        id: id
      });
    }
  );
});

// Update game
app.put('/api/games/:id', (req, res) => {
  const { date, opponent, location, ourScore, opponentScore, period, isComplete } = req.body;
  
  db.run(
    `UPDATE games 
     SET date = ?, opponent = ?, location = ?, ourScore = ?, opponentScore = ?, period = ?, isComplete = ?, updatedAt = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [date, opponent, location, ourScore, opponentScore, period, isComplete ? 1 : 0, req.params.id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        success: true,
        message: 'Game updated successfully',
        changes: this.changes
      });
    }
  );
});

// Delete game
app.delete('/api/games/:id', (req, res) => {
  db.run('DELETE FROM games WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
        return;
    }
    res.json({
      success: true,
      message: 'Game deleted successfully',
      changes: this.changes
    });
  });
});

// ==================== GAME ACTIONS API ====================

// Add game action
app.post('/api/game-actions', (req, res) => {
  const { id, gameId, timestamp, type, playerId, goalieId, actionType, actionData } = req.body;
  
  db.run(
    `INSERT INTO game_actions (id, gameId, timestamp, type, playerId, goalieId, actionType, actionData) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, gameId, timestamp, type, playerId, goalieId, actionType, JSON.stringify(actionData)],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        success: true,
        message: 'Game action added successfully',
        id: id
      });
    }
  );
});

// Get game actions for a game
app.get('/api/game-actions/:gameId', (req, res) => {
  db.all(
    'SELECT * FROM game_actions WHERE gameId = ? ORDER BY timestamp',
    [req.params.gameId],
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        success: true,
        data: rows.map(row => ({
          ...row,
          actionData: row.actionData ? JSON.parse(row.actionData) : null
        }))
      });
    }
  );
});

// ==================== SEASON STATS API ====================

// Get all season stats
app.get('/api/season-stats', (req, res) => {
  db.all('SELECT * FROM season_stats', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ success: true, data: rows });
  });
});

// Update season stats for a player
app.post('/api/season-stats', (req, res) => {
  const { playerId, goals, assists, shots, hitsFor, hitsAgainst, pim, faceoffsWon, faceoffsLost, plusMinus, ppg, shg, ppga } = req.body;
  
  db.run(
    `INSERT INTO season_stats (playerId, goals, assists, shots, hitsFor, hitsAgainst, pim, faceoffsWon, faceoffsLost, plusMinus, ppg, shg, ppga)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(playerId) DO UPDATE SET
       goals = excluded.goals,
       assists = excluded.assists,
       shots = excluded.shots,
       hitsFor = excluded.hitsFor,
       hitsAgainst = excluded.hitsAgainst,
       pim = excluded.pim,
       faceoffsWon = excluded.faceoffsWon,
       faceoffsLost = excluded.faceoffsLost,
       plusMinus = excluded.plusMinus,
       ppg = excluded.ppg,
       shg = excluded.shg,
       ppga = excluded.ppga,
       updatedAt = CURRENT_TIMESTAMP`,
    [playerId, goals, assists, shots, hitsFor, hitsAgainst, pim, faceoffsWon, faceoffsLost, plusMinus, ppg, shg, ppga],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        success: true,
        message: 'Season stats updated successfully'
      });
    }
  );
});

// ==================== UTILITY API ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'HockeyTrackerPro API is running',
    timestamp: new Date().toISOString()
  });
});

// Clear all data
app.delete('/api/clear-all', (req, res) => {
  db.serialize(() => {
    db.run('DELETE FROM game_actions');
    db.run('DELETE FROM season_stats');
    db.run('DELETE FROM games');
    db.run('DELETE FROM players', function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        success: true,
        message: 'All data cleared successfully'
      });
    });
  });
});

// Export all data
app.get('/api/export', (req, res) => {
  const exportData = {};
  
  db.all('SELECT * FROM players', [], (err, players) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    exportData.players = players;
    
    db.all('SELECT * FROM games', [], (err, games) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      exportData.games = games;
      
      db.all('SELECT * FROM season_stats', [], (err, stats) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        exportData.seasonStats = stats;
        exportData.exportDate = new Date().toISOString();
        exportData.version = '2.0';
        
        res.json({
          success: true,
          data: exportData
        });
      });
    });
  });
});

// Import data
app.post('/api/import', (req, res) => {
  const { players, games, seasonStats } = req.body;
  
  db.serialize(() => {
    // Clear existing data
    db.run('DELETE FROM game_actions');
    db.run('DELETE FROM season_stats');
    db.run('DELETE FROM games');
    db.run('DELETE FROM players');
    
    // Import players
    if (players && players.length > 0) {
      const stmt = db.prepare(`INSERT INTO players (id, name, jerseyNumber, position, isActive, isGoalie) VALUES (?, ?, ?, ?, ?, ?)`);
      players.forEach(player => {
        stmt.run([player.id, player.name, player.jerseyNumber, player.position, player.isActive ? 1 : 0, player.isGoalie ? 1 : 0]);
      });
      stmt.finalize();
    }
    
    // Import games
    if (games && games.length > 0) {
      const stmt = db.prepare(`INSERT INTO games (id, date, opponent, location, ourScore, opponentScore, period, isComplete) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
      games.forEach(game => {
        stmt.run([game.id, game.date, game.opponent, game.location, game.ourScore, game.opponentScore, game.period, game.isComplete ? 1 : 0]);
      });
      stmt.finalize();
    }
    
    // Import season stats
    if (seasonStats && seasonStats.length > 0) {
      const stmt = db.prepare(`INSERT INTO season_stats (playerId, goals, assists, shots, hitsFor, hitsAgainst, pim, faceoffsWon, faceoffsLost, plusMinus, ppg, shg, ppga) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
      seasonStats.forEach(stat => {
        stmt.run([stat.playerId, stat.goals, stat.assists, stat.shots, stat.hitsFor, stat.hitsAgainst, stat.pim, stat.faceoffsWon, stat.faceoffsLost, stat.plusMinus, stat.ppg, stat.shg, stat.ppga]);
      });
      stmt.finalize();
    }
    
    res.json({
      success: true,
      message: 'Data imported successfully'
    });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 HockeyTrackerPro Server running on port ${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
  console.log(`🗄️  Database: ${dbPath}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('✅ Database connection closed');
    }
    process.exit(0);
  });
});
