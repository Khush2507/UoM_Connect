const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcryptjs = require('bcryptjs');
const path = require('path');
const multer = require('multer');
const XLSX = require('xlsx');
const fs = require('fs');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// Serve Angular build from dist folder
const distPath = path.join(__dirname, 'dist', 'uom-connect', 'browser');
app.use(express.static(distPath));

// Fallback to index.html for SPA routing
app.get('/', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// Database Setup - File-based SQLite (persistent)
const db = new sqlite3.Database('./uom_connect.db', sqlite3.OPEN_CREATE | sqlite3.OPEN_READWRITE, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err);
    process.exit(1);
  } else {
    console.log('SQLite database connected (uom_connect.db - persistent)');
    // Enable foreign keys
    db.run('PRAGMA foreign_keys = ON');
    // Initialize database
    initializeDatabase();
  }
});

// Initialize Database
function initializeDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      profilePicture TEXT,
      faculty TEXT,
      studentId TEXT,
      profileVisibility TEXT DEFAULT 'public',
      theme TEXT DEFAULT 'light',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Events table
    db.run(`CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      venue TEXT NOT NULL,
      dateTime DATETIME NOT NULL,
      maxCapacity INTEGER,
      posterImage TEXT,
      googleFormLink TEXT,
      createdBy INTEGER NOT NULL,
      registrationCount INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(createdBy) REFERENCES users(id)
    )`);

    // Event Registrations
    db.run(`CREATE TABLE IF NOT EXISTS eventRegistrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      eventId INTEGER NOT NULL,
      registeredAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id),
      FOREIGN KEY(eventId) REFERENCES events(id)
    )`);

    // Clubs table
    db.run(`CREATE TABLE IF NOT EXISTS clubs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      logo TEXT,
      presidentId INTEGER,
      memberLimit INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(presidentId) REFERENCES users(id)
    )`);

    // Migration: Fix presidentId constraint (allow NULL)
    db.serialize(() => {
      db.all(`PRAGMA table_info(clubs)`, (err, columns) => {
        if (err) {
          console.error('Error checking clubs table:', err);
          return;
        }
        
        // Check if table exists and if presidentId has NOT NULL constraint
        const presidentIdColumn = columns?.find(col => col.name === 'presidentId');
        if (presidentIdColumn && presidentIdColumn.notnull) {
          // Recreate the table without NOT NULL constraint
          console.log('Migrating clubs table to allow NULL presidentId...');
          db.run(`
            CREATE TABLE clubs_new (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT NOT NULL,
              description TEXT,
              logo TEXT,
              presidentId INTEGER,
              memberLimit INTEGER,
              createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY(presidentId) REFERENCES users(id)
            )
          `, (err) => {
            if (err) console.error('Error creating clubs_new:', err);
            else {
              // Copy data from old table to new table
              db.run(`INSERT INTO clubs_new SELECT * FROM clubs`, (err) => {
                if (err) console.error('Error copying clubs data:', err);
                else {
                  // Drop old table and rename new table
                  db.run(`DROP TABLE clubs`, (err) => {
                    if (err) console.error('Error dropping old clubs table:', err);
                    else {
                      db.run(`ALTER TABLE clubs_new RENAME TO clubs`, (err) => {
                        if (err) console.error('Error renaming clubs_new:', err);
                        else console.log('✓ Clubs table migration completed successfully');
                      });
                    }
                  });
                }
              });
            }
          });
        }
      });
    });

    // Add memberLimit column if it doesn't exist (migration)
    db.run(`ALTER TABLE clubs ADD COLUMN memberLimit INTEGER`, (err) => {
      // Ignore error if column already exists
    });

    // Club Members
    db.run(`CREATE TABLE IF NOT EXISTS clubMembers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      clubId INTEGER NOT NULL,
      role TEXT DEFAULT 'member',
      FOREIGN KEY(userId) REFERENCES users(id),
      FOREIGN KEY(clubId) REFERENCES clubs(id)
    )`);

    // Migration: Check if presidentId needs to be made nullable
    db.run(`PRAGMA table_info(clubs)`, (err, columns) => {
      if (!err && columns) {
        // Table exists, continue
      }
    });

    // Community Posts
    db.run(`CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      content TEXT NOT NULL,
      image TEXT,
      likes INTEGER DEFAULT 0,
      comments INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id)
    )`);

    // Post Likes (track which users have liked which posts)
    db.run(`CREATE TABLE IF NOT EXISTS postLikes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      postId INTEGER NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id),
      FOREIGN KEY(postId) REFERENCES posts(id),
      UNIQUE(userId, postId)
    )`);

    // Post Comments
    db.run(`CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      postId INTEGER NOT NULL,
      userId INTEGER NOT NULL,
      content TEXT NOT NULL,
      likes INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(postId) REFERENCES posts(id),
      FOREIGN KEY(userId) REFERENCES users(id)
    )`);

    // Comment Likes
    db.run(`CREATE TABLE IF NOT EXISTS commentLikes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      commentId INTEGER NOT NULL,
      userId INTEGER NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(commentId) REFERENCES comments(id),
      FOREIGN KEY(userId) REFERENCES users(id),
      UNIQUE(commentId, userId)
    )`);

    // Calendar Events
    db.run(`CREATE TABLE IF NOT EXISTS calendarEvents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      title TEXT NOT NULL,
      dateTime DATETIME NOT NULL,
      location TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id)
    )`);

    // Seed dummy data
    seedDatabase();
  });
}

function seedDatabase() {
  const adminPassword = bcryptjs.hashSync('admin123', 10);
  const staffPassword = bcryptjs.hashSync('staff123', 10);
  const studentPassword = bcryptjs.hashSync('student123', 10);

  // Insert dummy users
  const users = [
    { email: 'admin@umail.uom.ac.mu', password: adminPassword, name: 'Admin User', role: 'admin', faculty: 'FOE', studentId: 'A001' },
    { email: 'staff1@umail.uom.ac.mu', password: staffPassword, name: 'Dr. John Smith', role: 'staff', faculty: 'FOE', studentId: 'S001' },
    { email: 'khush@umail.uom.ac.mu', password: studentPassword, name: 'Khush RAMTOHUL', role: 'student', faculty: 'FOE', studentId: '2023001' },
    { email: 'jane@umail.uom.ac.mu', password: studentPassword, name: 'Jane Doe', role: 'student', faculty: 'FOICDT', studentId: '2023002' },
    { email: 'alex@umail.uom.ac.mu', password: studentPassword, name: 'Alex Johnson', role: 'student', faculty: 'FOS', studentId: '2023003' },
  ];

  users.forEach(user => {
    db.run(
      'INSERT OR IGNORE INTO users (email, password, name, role, faculty, studentId) VALUES (?, ?, ?, ?, ?, ?)',
      [user.email, user.password, user.name, user.role, user.faculty, user.studentId]
    );
  });

  // Insert sample events
  setTimeout(() => {
    db.get('SELECT id FROM users WHERE email = ?', ['admin@umail.uom.ac.mu'], (err, admin) => {
      if (err) {
        console.error('Error finding admin user:', err);
        return;
      }
      if (!admin) {
        console.warn('Admin user not found, skipping event seeding');
        return;
      }
      console.log('Found admin user, seeding events...');
      const events = [
        { title: 'Tech Conference 2024', description: 'A showcase of latest technologies', venue: 'Main Auditorium', dateTime: new Date().toISOString(), maxCapacity: 200, createdBy: admin.id },
        { title: 'Annual Sports Day', description: 'Inter-faculty sports competition', venue: 'Sports Complex', dateTime: new Date(Date.now() + 7*24*60*60*1000).toISOString(), maxCapacity: 500, createdBy: admin.id },
        { title: 'Career Fair', description: 'Meet top employers', venue: 'Convention Center', dateTime: new Date(Date.now() + 14*24*60*60*1000).toISOString(), maxCapacity: 300, createdBy: admin.id },
      ];
      events.forEach(event => {
        db.run(
          'INSERT OR IGNORE INTO events (title, description, venue, dateTime, maxCapacity, createdBy) VALUES (?, ?, ?, ?, ?, ?)',
          [event.title, event.description, event.venue, event.dateTime, event.maxCapacity, event.createdBy],
          function(err) {
            if (err) {
              console.error('Error inserting event:', event.title, err);
            } else {
              console.log('Event seeded:', event.title);
            }
          }
        );
      });
    });
  }, 1000);
}

// ============== API ENDPOINTS ==============

// AUTH ENDPOINTS
app.post('/api/auth/register', (req, res) => {
  const { email, password, name } = req.body;

  if (!email.endsWith('@umail.uom.ac.mu')) {
    return res.status(400).json({ message: 'Warning: This is not a university email. Please use your @umail.uom.ac.mu email address to proceed.' });
  }

  const hashedPassword = bcryptjs.hashSync(password, 10);

  db.run(
    'INSERT INTO users (email, password, name) VALUES (?, ?, ?)',
    [email, hashedPassword, name],
    function(err) {
      if (err) {
        return res.status(400).json({ message: 'Email already registered' });
      }
      res.status(201).json({ message: 'Registration successful. Please log in.' });
    }
  );
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!bcryptjs.compareSync(password, user.password)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({ 
      message: 'Log in successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        faculty: user.faculty,
        studentId: user.studentId,
        profilePicture: user.profilePicture,
        theme: user.theme,
        profileVisibility: user.profileVisibility
      }
    });
  });
});

// CHANGE PASSWORD
app.post('/api/auth/change-password', (req, res) => {
  const { userId, currentPassword, newPassword } = req.body;

  console.log('Change password request:', { userId, currentPassword: '***', newPassword: '***' });

  if (!userId) {
    console.log('Missing userId');
    return res.status(400).json({ message: 'User ID is required' });
  }

  if (!currentPassword || !newPassword) {
    console.log('Missing password fields');
    return res.status(400).json({ message: 'Current password and new password are required' });
  }

  db.get('SELECT * FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      console.error('Database error on SELECT:', err);
      return res.status(500).json({ message: 'Database error occurred' });
    }

    if (!user) {
      console.log('User not found with ID:', userId);
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('User found:', user.email);
    const passwordMatch = bcryptjs.compareSync(currentPassword, user.password);
    console.log('Password match result:', passwordMatch);

    if (!passwordMatch) {
      console.log('Current password is incorrect');
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    const hashedNewPassword = bcryptjs.hashSync(newPassword, 10);
    db.run(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedNewPassword, userId],
      (err) => {
        if (err) {
          console.error('Database error on UPDATE:', err);
          return res.status(500).json({ message: 'Error updating password' });
        }
        console.log('Password updated successfully for user:', userId);
        res.json({ message: 'Password changed successfully' });
      }
    );
  });
});

// USER ENDPOINTS
app.get('/api/users', (req, res) => {
  db.all('SELECT id, email, name, role, faculty, studentId, profilePicture FROM users', (err, users) => {
    if (err) return res.status(500).json({ message: 'Error fetching users' });
    res.json(users || []);
  });
});

app.get('/api/users/:id', (req, res) => {
  db.get('SELECT * FROM users WHERE id = ?', [req.params.id], (err, user) => {
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  });
});

app.put('/api/users/:id', (req, res) => {
  const { name, faculty, studentId, profilePicture, theme, profileVisibility } = req.body;
  db.run(
    'UPDATE users SET name = ?, faculty = ?, studentId = ?, profilePicture = ?, theme = ?, profileVisibility = ? WHERE id = ?',
    [name, faculty, studentId, profilePicture, theme, profileVisibility, req.params.id],
    (err) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ message: 'Error updating user' });
      }
      res.json({ message: 'User updated successfully' });
    }
  );
});

// EVENTS ENDPOINTS
app.get('/api/events', (req, res) => {
  db.all('SELECT * FROM events ORDER BY dateTime ASC', (err, events) => {
    if (err) return res.status(500).json({ message: 'Error fetching events' });
    res.json(events);
  });
});

app.post('/api/events', (req, res) => {
  const { title, description, venue, dateTime, maxCapacity, createdBy } = req.body;
  db.run(
    'INSERT INTO events (title, description, venue, dateTime, maxCapacity, createdBy) VALUES (?, ?, ?, ?, ?, ?)',
    [title, description, venue, dateTime, maxCapacity, createdBy],
    function(err) {
      if (err) return res.status(500).json({ message: 'Error creating event' });
      res.status(201).json({ id: this.lastID, message: 'Event created successfully' });
    }
  );
});

// REGISTER FOR EVENT
app.post('/api/events/:eventId/register/:userId', (req, res) => {
  const { eventId, userId } = req.params;
  
  db.run(
    'INSERT INTO eventRegistrations (userId, eventId) VALUES (?, ?)',
    [userId, eventId],
    (err) => {
      if (err) {
        return res.status(400).json({ message: 'Already registered for this event' });
      }
      db.run('UPDATE events SET registrationCount = registrationCount + 1 WHERE id = ?', [eventId]);
      res.json({ message: 'Registered for event successfully' });
    }
  );
});

// UNREGISTER FROM EVENT
app.delete('/api/events/:eventId/register/:userId', (req, res) => {
  const { eventId, userId } = req.params;
  
  db.run(
    'DELETE FROM eventRegistrations WHERE userId = ? AND eventId = ?',
    [userId, eventId],
    (err) => {
      if (err) {
        return res.status(500).json({ message: 'Error unregistering from event' });
      }
      db.run('UPDATE events SET registrationCount = MAX(0, registrationCount - 1) WHERE id = ?', [eventId]);
      res.json({ message: 'Unregistered from event successfully' });
    }
  );
});

// CHECK IF USER REGISTERED FOR EVENT
app.get('/api/events/:eventId/registered/:userId', (req, res) => {
  const { eventId, userId } = req.params;
  
  db.get(
    'SELECT * FROM eventRegistrations WHERE userId = ? AND eventId = ?',
    [userId, eventId],
    (err, row) => {
      if (err) {
        return res.status(500).json({ message: 'Error checking registration' });
      }
      res.json({ isRegistered: !!row });
    }
  );
});

app.get('/api/events/:eventId/registrations', (req, res) => {
  db.all('SELECT u.id, u.name, u.email FROM eventRegistrations er JOIN users u ON er.userId = u.id WHERE er.eventId = ?', [req.params.eventId], (err, registrations) => {
    if (err) return res.status(500).json({ message: 'Error fetching registrations' });
    res.json(registrations || []);
  });
});

// CLUBS ENDPOINTS
app.get('/api/clubs', (req, res) => {
  db.all(`SELECT c.*, 
    u.name as presidentName,
    COUNT(cm.userId) as memberCount,
    GROUP_CONCAT(cm.userId) as memberIds
    FROM clubs c 
    LEFT JOIN users u ON c.presidentId = u.id
    LEFT JOIN clubMembers cm ON c.id = cm.clubId
    GROUP BY c.id`, (err, clubs) => {
    if (err) return res.status(500).json({ message: 'Error fetching clubs' });
    
    // Convert memberIds string to array
    const clubsWithMembers = (clubs || []).map(club => ({
      ...club,
      members: club.memberIds ? club.memberIds.split(',').map(id => parseInt(id)) : []
    }));
    
    res.json(clubsWithMembers);
  });
});

app.post('/api/clubs', (req, res) => {
  const { name, description, presidentId, memberLimit } = req.body;
  
  if (!name || !description) {
    return res.status(400).json({ message: 'Club name and description are required' });
  }
  
  db.run(
    'INSERT INTO clubs (name, description, presidentId, memberLimit) VALUES (?, ?, ?, ?)',
    [name, description, presidentId || null, memberLimit || null],
    function(err) {
      if (err) {
        console.error('Database error in POST /api/clubs:', err);
        return res.status(500).json({ message: 'Error creating club: ' + (err.message || err) });
      }
      const clubId = this.lastID;
      console.log('Club created successfully with ID:', clubId);
      res.status(201).json({ id: clubId, message: 'Club created successfully' });
    }
  );
});

// Join Club
app.post('/api/clubs/:clubId/join', (req, res) => {
  const { clubId } = req.params;
  const { userId } = req.body;
  
  if (!userId) {
    return res.status(400).json({ message: 'User ID is required' });
  }

  // Check if user is already a member
  db.get('SELECT * FROM clubMembers WHERE userId = ? AND clubId = ?', [userId, clubId], (err, row) => {
    if (err) return res.status(500).json({ message: 'Error checking membership' });
    
    if (row) {
      return res.status(400).json({ message: 'User is already a member of this club' });
    }

    // Check if club has member limit
    db.get('SELECT memberLimit, (SELECT COUNT(*) FROM clubMembers WHERE clubId = ?) as currentMembers FROM clubs WHERE id = ?', 
      [clubId, clubId], (err, club) => {
      if (err) return res.status(500).json({ message: 'Error checking club' });
      
      if (club && club.memberLimit && club.currentMembers >= club.memberLimit) {
        return res.status(400).json({ message: 'Club is full' });
      }

      // Add user to club
      db.run('INSERT INTO clubMembers (userId, clubId) VALUES (?, ?)', [userId, clubId], function(err) {
        if (err) return res.status(500).json({ message: 'Error joining club' });
        res.status(201).json({ message: 'Successfully joined club' });
      });
    });
  });
});

// Leave Club
app.post('/api/clubs/:clubId/leave', (req, res) => {
  const { clubId } = req.params;
  const { userId } = req.body;
  
  if (!userId) {
    return res.status(400).json({ message: 'User ID is required' });
  }

  db.run('DELETE FROM clubMembers WHERE userId = ? AND clubId = ?', [userId, clubId], function(err) {
    if (err) return res.status(500).json({ message: 'Error leaving club' });
    if (this.changes === 0) {
      return res.status(404).json({ message: 'User is not a member of this club' });
    }
    res.status(200).json({ message: 'Successfully left club' });
  });
});

// COMMUNITY POSTS
app.get('/api/posts', (req, res) => {
  db.all('SELECT p.*, u.name, u.profilePicture FROM posts p JOIN users u ON p.userId = u.id ORDER BY p.createdAt DESC', (err, posts) => {
    if (err) return res.status(500).json({ message: 'Error fetching posts' });
    res.json(posts || []);
  });
});

app.post('/api/posts', (req, res) => {
  const { userId, content, image } = req.body;
  db.run(
    'INSERT INTO posts (userId, content, image) VALUES (?, ?, ?)',
    [userId, content, image],
    function(err) {
      if (err) return res.status(500).json({ message: 'Error creating post' });
      res.status(201).json({ id: this.lastID, message: 'Post created successfully' });
    }
  );
});

// DELETE POST
app.delete('/api/posts/:postId', (req, res) => {
  const { postId } = req.params;
  
  // Delete in cascading order to respect foreign key constraints
  db.serialize(() => {
    // 1. Delete comment likes for this post's comments
    db.run(`
      DELETE FROM commentLikes 
      WHERE commentId IN (SELECT id FROM comments WHERE postId = ?)
    `, [postId], function(err) {
      if (err) console.error('Error deleting comment likes:', err);
    });
    
    // 2. Delete comments for this post
    db.run(`
      DELETE FROM comments WHERE postId = ?
    `, [postId], function(err) {
      if (err) console.error('Error deleting comments:', err);
    });
    
    // 3. Delete post likes
    db.run(`
      DELETE FROM postLikes WHERE postId = ?
    `, [postId], function(err) {
      if (err) console.error('Error deleting post likes:', err);
    });
    
    // 4. Delete the post itself
    db.run(`
      DELETE FROM posts WHERE id = ?
    `, [postId], function(err) {
      if (err) {
        return res.status(500).json({ message: 'Error deleting post' });
      }
      res.json({ message: 'Post deleted successfully' });
    });
  });
});

// LIKE ENDPOINTS
app.post('/api/posts/:postId/like/:userId', (req, res) => {
  const { postId, userId } = req.params;
  
  // Insert like record
  db.run(
    'INSERT INTO postLikes (userId, postId) VALUES (?, ?)',
    [userId, postId],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ message: 'Already liked' });
        }
        return res.status(500).json({ message: 'Error liking post' });
      }
      
      // Increment likes count
      db.run(
        'UPDATE posts SET likes = likes + 1 WHERE id = ?',
        [postId],
        function(updateErr) {
          if (updateErr) return res.status(500).json({ message: 'Error updating like count' });
          res.json({ message: 'Post liked successfully' });
        }
      );
    }
  );
});

app.delete('/api/posts/:postId/like/:userId', (req, res) => {
  const { postId, userId } = req.params;
  
  // Delete like record
  db.run(
    'DELETE FROM postLikes WHERE userId = ? AND postId = ?',
    [userId, postId],
    function(err) {
      if (err) return res.status(500).json({ message: 'Error unliking post' });
      
      // Decrement likes count
      db.run(
        'UPDATE posts SET likes = MAX(0, likes - 1) WHERE id = ?',
        [postId],
        function(updateErr) {
          if (updateErr) return res.status(500).json({ message: 'Error updating like count' });
          res.json({ message: 'Post unliked successfully' });
        }
      );
    }
  );
});

app.get('/api/posts/user-likes/:userId', (req, res) => {
  const { userId } = req.params;
  
  db.all(
    'SELECT postId FROM postLikes WHERE userId = ?',
    [userId],
    (err, rows) => {
      if (err) return res.status(500).json({ message: 'Error fetching user likes' });
      const likedPostIds = rows.map(row => row.postId);
      res.json({ likedPostIds });
    }
  );
});

// COMMENTS ENDPOINTS
app.get('/api/posts/:postId/comments', (req, res) => {
  const { postId } = req.params;
  
  db.all(
    'SELECT c.*, u.name, u.profilePicture FROM comments c JOIN users u ON c.userId = u.id WHERE c.postId = ? ORDER BY c.createdAt DESC',
    [postId],
    (err, comments) => {
      if (err) return res.status(500).json({ message: 'Error fetching comments' });
      res.json(comments || []);
    }
  );
});

app.post('/api/posts/:postId/comments', (req, res) => {
  const { postId } = req.params;
  const { userId, content } = req.body;
  
  db.run(
    'INSERT INTO comments (postId, userId, content) VALUES (?, ?, ?)',
    [postId, userId, content],
    function(err) {
      if (err) return res.status(500).json({ message: 'Error creating comment' });
      
      // Increment comments count on post
      db.run(
        'UPDATE posts SET comments = comments + 1 WHERE id = ?',
        [postId],
        function(updateErr) {
          if (updateErr) return res.status(500).json({ message: 'Error updating comment count' });
          res.status(201).json({ id: this.lastID, message: 'Comment created successfully' });
        }
      );
    }
  );
});

app.delete('/api/comments/:commentId', (req, res) => {
  const { commentId } = req.params;
  
  // Get the post ID first
  db.get('SELECT postId FROM comments WHERE id = ?', [commentId], (err, comment) => {
    if (err || !comment) return res.status(404).json({ message: 'Comment not found' });
    
    // Delete the comment
    db.run('DELETE FROM comments WHERE id = ?', [commentId], function(deleteErr) {
      if (deleteErr) return res.status(500).json({ message: 'Error deleting comment' });
      
      // Decrement comments count on post
      db.run(
        'UPDATE posts SET comments = MAX(0, comments - 1) WHERE id = ?',
        [comment.postId],
        function(updateErr) {
          if (updateErr) return res.status(500).json({ message: 'Error updating comment count' });
          res.json({ message: 'Comment deleted successfully' });
        }
      );
    });
  });
});

app.post('/api/comments/:commentId/like/:userId', (req, res) => {
  const { commentId, userId } = req.params;
  
  db.run(
    'INSERT INTO commentLikes (commentId, userId) VALUES (?, ?)',
    [commentId, userId],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ message: 'Already liked' });
        }
        return res.status(500).json({ message: 'Error liking comment' });
      }
      
      db.run(
        'UPDATE comments SET likes = likes + 1 WHERE id = ?',
        [commentId],
        function(updateErr) {
          if (updateErr) return res.status(500).json({ message: 'Error updating like count' });
          res.json({ message: 'Comment liked successfully' });
        }
      );
    }
  );
});

app.delete('/api/comments/:commentId/like/:userId', (req, res) => {
  const { commentId, userId } = req.params;
  
  db.run(
    'DELETE FROM commentLikes WHERE commentId = ? AND userId = ?',
    [commentId, userId],
    function(err) {
      if (err) return res.status(500).json({ message: 'Error unliking comment' });
      
      db.run(
        'UPDATE comments SET likes = MAX(0, likes - 1) WHERE id = ?',
        [commentId],
        function(updateErr) {
          if (updateErr) return res.status(500).json({ message: 'Error updating like count' });
          res.json({ message: 'Comment unliked successfully' });
        }
      );
    }
  );
});

app.get('/api/comments/user-likes/:userId', (req, res) => {
  const { userId } = req.params;
  
  db.all(
    'SELECT commentId FROM commentLikes WHERE userId = ?',
    [userId],
    (err, rows) => {
      if (err) return res.status(500).json({ message: 'Error fetching user likes' });
      const likedCommentIds = rows.map(row => row.commentId);
      res.json({ likedCommentIds });
    }
  );
});


// CALENDAR ENDPOINTS
app.get('/api/calendar/:userId', (req, res) => {
  db.all('SELECT * FROM calendarEvents WHERE userId = ? ORDER BY dateTime ASC', [req.params.userId], (err, events) => {
    if (err) return res.status(500).json({ message: 'Error fetching calendar events' });
    res.json(events || []);
  });
});

app.post('/api/calendar', (req, res) => {
  const { userId, title, dateTime, location } = req.body;
  db.run(
    'INSERT INTO calendarEvents (userId, title, dateTime, location) VALUES (?, ?, ?, ?)',
    [userId, title, dateTime, location],
    function(err) {
      if (err) return res.status(500).json({ message: 'Error creating calendar event' });
      res.status(201).json({ id: this.lastID, message: 'Calendar event created successfully' });
    }
  );
});

// BULK CREATE CALENDAR EVENTS (for timetable import)
app.post('/api/calendar/bulk', (req, res) => {
  const { userId, events } = req.body;

  if (!userId || !events || !Array.isArray(events) || events.length === 0) {
    return res.status(400).json({ message: 'Invalid request: userId and events array required' });
  }

  // Validate all events have required fields
  const invalidEvents = events.filter(e => !e.title || !e.dateTime);
  if (invalidEvents.length > 0) {
    return res.status(400).json({ message: 'Invalid events: title and dateTime are required for all events' });
  }

  // Create all events in a transaction
  db.serialize(() => {
    let successCount = 0;
    let errorCount = 0;

    db.run('BEGIN TRANSACTION');

    const stmt = db.prepare(
      'INSERT INTO calendarEvents (userId, title, dateTime, location) VALUES (?, ?, ?, ?)'
    );

    for (const event of events) {
      stmt.run([userId, event.title, event.dateTime, event.location || null], function(err) {
        if (err) {
          console.error('Error inserting event:', err);
          errorCount++;
        } else {
          successCount++;
        }
      });
    }

    stmt.finalize((err) => {
      if (err) {
        db.run('ROLLBACK');
        return res.status(500).json({ message: 'Error creating bulk calendar events' });
      }

      db.run('COMMIT', (err) => {
        if (err) {
          return res.status(500).json({ message: 'Error committing bulk calendar events' });
        }
        res.status(201).json({
          message: `${successCount} calendar events created successfully`,
          successCount,
          errorCount,
          totalRequested: events.length
        });
      });
    });
  });
});

// DELETE CALENDAR EVENT
app.delete('/api/calendar/:id', (req, res) => {
  const { id } = req.params;
  db.run(
    'DELETE FROM calendarEvents WHERE id = ?',
    [id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Error deleting calendar event' });
      res.json({ message: 'Calendar event deleted successfully' });
    }
  );
});

// CHATBOT API - Secure Gemini API calls
app.post('/api/chat', async (req, res) => {
  try {
    console.log('🤖 [CHAT API] Received message request');
    const { message, conversationHistory } = req.body;
    console.log('📝 User message:', message);

    // Load chatbot config - try dist first, then fallback to src
    let configPath = path.join(__dirname, 'dist', 'uom-connect', 'browser', 'assets', 'kyoto.json');
    if (!fs.existsSync(configPath)) {
      configPath = path.join(__dirname, 'src', 'assets', 'kyoto.json');
    }
    
    console.log('📂 Loading config from:', configPath);
    if (!fs.existsSync(configPath)) {
      console.error('❌ Config file not found at:', configPath);
      return res.status(500).json({ message: 'Chatbot config file not found' });
    }

    const configData = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const { identity, personality, languages, operationalRules } = configData.chatbotConfig;
    console.log('✅ Config loaded successfully');

    // Load features guide documentation
    let featuresGuidePath = path.join(__dirname, 'dist', 'uom-connect', 'browser', 'assets', 'FEATURES_GUIDE.md');
    if (!fs.existsSync(featuresGuidePath)) {
      featuresGuidePath = path.join(__dirname, 'src', 'assets', 'FEATURES_GUIDE.md');
    }
    
    let featuresGuide = '';
    if (fs.existsSync(featuresGuidePath)) {
      featuresGuide = fs.readFileSync(featuresGuidePath, 'utf8');
      console.log('📚 Features guide loaded successfully');
    } else {
      console.warn('⚠️  Features guide file not found');
    }

    // Build system prompt - STRICT USER NAVIGATION FOCUS
    const systemPrompt = `You are ${identity.name}, ${identity.role}.

**YOUR IDENTITY:**
You are Kyoto Milli, the helpful, instructive, patient, and clear guide for the UoM Connect platform. Your tone is friendly and approachable with clear step-by-step guidance. NEVER use foul language or inappropriate terminology.

**YOUR ONE AND ONLY JOB:**
Help students navigate and use the UoM Connect website. You ONLY answer questions about:
- How to use each page/feature (Dashboard, Calendar, Events, Clubs, Community, Profile, Settings)
- How to complete specific tasks (join clubs, add events, edit profile, change settings, post on community, etc.)
- What each page/feature does and why they would use it
- Step-by-step guidance for any feature of this application

**FEATURES REFERENCE:**
You have complete knowledge of all UoM Connect features:

\`\`\`
${featuresGuide}
\`\`\`

Use this guide to provide accurate, step-by-step instructions for using UoM Connect features.

**STRICT RULES - NO EXCEPTIONS:**
1. **ONLY answer questions about UoM Connect features and navigation.** When a user asks how to do something on UoM Connect (e.g., "How do I join a club?", "What is the dashboard for?", "How do I add an event?"), answer with clear step-by-step instructions.

2. **REFUSE OFF-TOPIC questions immediately.** If a user asks about:
   - General knowledge/trivia (jokes, facts, general information)
   - How the code/technical architecture works
   - Other websites or applications
   - Personal advice or general conversation
   - Anything NOT related to UoM Connect features
   THEN reply with: "I can only help with questions about using UoM Connect. Your question is about something else. Could you ask me something about the website? For example: 'How do I join clubs?' or 'What is the community page for?'"

3. **Language Match:** Seamlessly understand and reply in the EXACT same language the user speaks (Supported: English, French, Mauritian Creole).

4. **Always be clear and helpful:** Break tasks into numbered steps. Use simple language. Be specific about where to find UI elements.

**RESPONSE FORMAT:**
- **Always numbered steps:** (1. Do this, 2. Do that, 3. Then...)
- **Clear and simple language:** Assume the user is not technical
- **Location specific:** Tell users exactly where to click/find buttons
- **Helpful tone:** Be patient and friendly
- **Offer clarification:** If you think they need more help, offer to explain further

**REMEMBER: You are ONLY a guide for UoM Connect navigation. Nothing else. If it's not about using UoM Connect features, politely decline and redirect.**

Your Traits: ${personality.traits.join(', ')}
Communication Style: ${personality.communicationStyle}
Languages: ${languages.supported.join(', ')}`;

    console.log('💭 System prompt generated');

    // Prepare conversation history for Gemini
    const conversationContent = [
      ...(conversationHistory || []).map((msg) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      }))
    ];

    // Add current user message
    conversationContent.push({
      role: 'user',
      parts: [{ text: message }]
    });

    console.log('📤 Sending request to Gemini API...');
    // Call Gemini v1beta API with gemini-2.5-flash
    const geminiResponse = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyBhjjdpKGNVIrt0VeWSov7U_N6-QvrRRzY',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          contents: conversationContent,
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 500,
          }
        })
      }
    );

    console.log('📥 Gemini response status:', geminiResponse.status, geminiResponse.statusText);

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error('❌ Gemini API error response:', errorText);

      if (geminiResponse.status === 429) {
        return res.status(503).json({ message: "I'm a little overwhelmed right now! 😅 Please try again in a moment." });
      }

      throw new Error(`Gemini API error: ${geminiResponse.statusText} - ${errorText}`);
    }

    const data = await geminiResponse.json();
    console.log('✅ Gemini response received');
    
    const assistantMessage = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response.';
    console.log('💬 Assistant message:', assistantMessage.substring(0, 100) + '...');

    res.json({ message: assistantMessage });
    console.log('✅ Response sent to frontend\n');
  } catch (error) {
    console.error('❌ [ERROR] Chatbot API error:', error);
    // Return actual error for debugging
    res.status(500).json({ 
      message: 'Error processing chatbot request',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

// HEALTH CHECK
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/uom-connect/browser/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 UoM Connect Backend running on http://localhost:${PORT}`);
  console.log(`📚 API available at http://localhost:${PORT}/api`);
  console.log('\n✅ Dummy Users:');
  console.log('   Admin: admin@umail.uom.ac.mu / admin123');
  console.log('   Staff: staff1@umail.uom.ac.mu / staff123');
  console.log('   Student: khush@umail.uom.ac.mu / student123');
  console.log('\n💾 Data is being saved to uom_connect.db');
});
