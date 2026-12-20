
const express = require('express');
const router = express.Router();
const User = require('../models/User');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({
        message: 'Please provide username, email, and password.'
      });
    }

    if (username.trim().length < 3) {
      return res.status(400).json({
        message: 'Username must be at least 3 characters.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters.'
      });
    }

    // Check whether username or email already exists
    const existingUser = await User.findOne({
      $or: [
        { username: username.trim() },
        { email: email.trim().toLowerCase() }
      ]
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Username or email is already registered.'
      });
    }

    // Create user (password is hashed by the User model)
    const newUser = await User.create({
      username,
      email,
      password
    });

    res.status(201).json({
      message: 'Registration successful!',
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email
      }
    });

  } catch (error) {
    console.error('Registration error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Username or email is already registered.'
      });
    }

    res.status(500).json({
      message: 'Server error during registration.'
    });
  }
});



// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password.'
      });
    }

    // Find user by email
    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    // Compare entered password with stored hash
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    // Create login session
    req.session.userId = user._id.toString();

    res.status(200).json({
      message: 'Login successful!',
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login error:', error);

    res.status(500).json({
      message: 'Server error during login.'
    });
  }
});


// GET /api/auth/me
// Check currently logged-in user
router.get('/me', async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        message: 'Not logged in.'
      });
    }

    const user = await User.findById(req.session.userId)
      .select('-password');

    if (!user) {
      req.session.destroy(() => {});

      return res.status(401).json({
        message: 'User not found.'
      });
    }

    res.status(200).json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Session check error:', error);

    res.status(500).json({
      message: 'Server error.'
    });
  }
});


// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        message: 'Logout failed.'
      });
    }

    res.clearCookie('connect.sid');

    res.status(200).json({
      message: 'Logout successful!'
    });
  });
});


module.exports = router;
