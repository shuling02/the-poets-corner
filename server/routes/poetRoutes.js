
const express = require('express');
const router = express.Router();

const Poet = require('../models/Poet');
const Poem = require('../models/Poem');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

// GET all poets (public)
router.get('/', async (req, res) => {
  try {
    const poets = await Poet.find().sort({ name: 1 });
    res.status(200).json(poets);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve poets',
      error: error.message
    });
  }
});

// GET a single poet by ID (public)
router.get('/:id', async (req, res) => {
  try {
    const poet = await Poet.findById(req.params.id);

    if (!poet) {
      return res.status(404).json({
        message: 'Poet not found'
      });
    }

    res.status(200).json(poet);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve poet',
      error: error.message
    });
  }
});

// CREATE a poet (admin only)
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      biography,
      birthYear,
      deathYear,
      nationality,
      image
    } = req.body;

    if (!name || !biography) {
      return res.status(400).json({
        message: 'Name and biography are required.'
      });
    }

    const poet = await Poet.create({
      name,
      biography,
      birthYear,
      deathYear,
      nationality,
      image
    });

    res.status(201).json({
      message: 'Poet created successfully!',
      poet
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to create poet',
      error: error.message
    });
  }
});

// UPDATE a poet (admin only)
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      biography,
      birthYear,
      deathYear,
      nationality,
      image
    } = req.body;

    const poet = await Poet.findByIdAndUpdate(
      req.params.id,
      {
        name,
        biography,
        birthYear,
        deathYear,
        nationality,
        image
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!poet) {
      return res.status(404).json({
        message: 'Poet not found.'
      });
    }

    res.status(200).json({
      message: 'Poet updated successfully!',
      poet
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to update poet',
      error: error.message
    });
  }
});

// DELETE a poet (admin only)
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    // Check whether this poet has any associated poems
    const existingPoems = await Poem.exists({
      author: req.params.id
    });

    if (existingPoems) {
      return res.status(409).json({
        message: 'This poet cannot be deleted because they have associated poems.'
      });
    }

    const poet = await Poet.findByIdAndDelete(req.params.id);

    if (!poet) {
      return res.status(404).json({
        message: 'Poet not found.'
      });
    }

    res.status(200).json({
      message: 'Poet deleted successfully!'
    });

  } catch (error) {
    res.status(400).json({
      message: 'Failed to delete poet',
      error: error.message
    });
  }
});

module.exports = router;

