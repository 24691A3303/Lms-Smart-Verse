const express = require('express');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const db = require('./db/db');
require('dotenv').config();
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

const PORT = process.env.PORT || 3000;

// --------------------
// Register API
// --------------------
app.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'All fields required' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const sql = 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)';
  db.query(sql, [name, email, hashedPassword, role], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ message: 'Email already registered' });
      }
      throw err;
    }
    res.json({ message: 'User registered successfully!' });
  });
});

// --------------------
// Login API
// --------------------
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const sql = 'SELECT * FROM users WHERE email = ?';
  db.query(sql, [email], async (err, results) => {
    if (err) throw err;
    if (results.length === 0) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Role-based redirect
    let redirectUrl = '/student';
    if (user.role === 'Teacher') redirectUrl = '/teacher';

    res.json({
      message: 'Login successful',
      user: { id: user.id, name: user.name, role: user.role },
      redirect: redirectUrl
    });
  });
});

// --------------------
// Serve Pages
// --------------------
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'register.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/teacher', (req, res) => res.sendFile(path.join(__dirname, 'public', 'teacher.html')));
app.get('/student', (req, res) => res.sendFile(path.join(__dirname, 'public', 'student.html')));

// --------------------
// Courses backend
// --------------------
app.post('/create-course', (req, res) => {
  const { title, description, duration } = req.body;
  if (!title || !description || !duration)
    return res.status(400).json({ message: 'All fields required' });

  const sql = 'INSERT INTO courses (title, description, duration) VALUES (?, ?, ?)';
  db.query(sql, [title, description, duration], (err, result) => {
    if (err) throw err;
    res.json({ message: 'Course created successfully!' });
  });
});

app.get('/courses', (req, res) => {
  const sql = 'SELECT * FROM courses';
  db.query(sql, (err, results) => {
    if (err) throw err;
    res.json(results);
  });
});
// Create course (Teacher only)
app.post('/create-course', (req, res) => {
  const { title, description, duration } = req.body;
  if (!title || !description || !duration)
    return res.status(400).json({ message: 'All fields required' });

  const sql = 'INSERT INTO courses (title, description, duration) VALUES (?, ?, ?)';
  db.query(sql, [title, description, duration], (err, result) => {
    if (err) throw err;
    res.json({ message: 'Course created successfully!' });
  });
});

// List all courses (for students & teachers)
app.get('/courses', (req, res) => {
  const sql = 'SELECT * FROM courses';
  db.query(sql, (err, results) => {
    if (err) throw err;
    res.json(results);
  });
});

// Serve login.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.get('/teacher', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'teacher.html'));
});

app.get('/student', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'student.html'));
});


// --------------------
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
{
  "name": "smartlearn-lms-backend",
  "version": "1.0.0",
  "description": "Backend for SmartLearn LMS with MySQL",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mysql2": "^3.6.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "cors": "^2.8.5",
    "multer": "^1.4.5",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}