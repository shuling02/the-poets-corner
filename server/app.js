
const express = require('express');
const cors = require('cors');

const poetRoutes = require('./routes/poetRoutes');
const poemRoutes = require('./routes/poemRoutes');
const commentRoutes = require('./routes/commentRoutes');
const authRoutes = require('./routes/authRoutes');

const session = require('express-session');
const { MongoStore } = require('connect-mongo');

const app = express();

const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

const mongoURI = isProduction
  ? process.env.MONGO_ATLAS_URI
  : process.env.MONGO_URI;

const frontendURL =
  process.env.FRONTEND_URL || 'http://localhost:5173';

// Trust the hosting provider's HTTPS proxy in production
if (isProduction) {
  app.set('trust proxy', 1);
}

// Middleware
app.use(cors({
  origin: frontendURL,
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
const sessionStore = isTest
  ? undefined
  : MongoStore.create({
      mongoUrl: mongoURI,
      collectionName: 'sessions'
    });

app.locals.sessionStore = sessionStore;

const sessionConfig = {
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 1000 * 60 * 60 * 24
  }
};

if (sessionStore) {
  sessionConfig.store = sessionStore;
}

app.use(session(sessionConfig));

// API routes
app.use('/api/poets', poetRoutes);
app.use('/api/poems', poemRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/auth', authRoutes);

// Test route
app.get('/api', (req, res) => {
  res.json({
    message: "Welcome to The Poet's Corner API!"
  });
});

module.exports = app;
