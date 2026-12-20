const express = require('express');
const router = express.Router();

const Comment = require('../models/Comment');
const mongoose = require('mongoose');
const Poem = require('../models/Poem');
const Poet = require('../models/Poet');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

// GET all poems (public)
router.get('/', async (req, res) => {
  try {
    const { century, title, author } = req.query;
    const filter = {};

    if (century) {
      filter.century = century;
    }

    if (title) {
      filter.title = { $regex: title, $options: 'i' };
    }

    if (author) {
      filter.author = author;
    }

    const poems = await Poem.find(filter)
      .populate('author', 'name')
      .sort({ title: 1 });

    res.status(200).json(poems);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve poems',
      error: error.message
    });
  }
});

// GET a single poem by ID (public)
router.get('/:id', async (req, res) => {
  try {
    const poem = await Poem.findById(req.params.id)
      .populate('author', 'name biography');

    if (!poem) {
      return res.status(404).json({
        message: 'Poem not found'
      });
    }

    res.status(200).json(poem);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve poem',
      error: error.message
    });
  }
});

// CREATE a poem (admin only)
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { title, content, author, century } = req.body;

    if (!title || !content || !author || !century) {
      return res.status(400).json({
        message: 'Title, content, author, and century are required.'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(author)) {
      return res.status(400).json({
        message: 'Invalid poet ID.'
      });
    }

    const poet = await Poet.findById(author);

    if (!poet) {
      return res.status(404).json({
        message: 'Author not found.'
      });
    }

    const poem = await Poem.create({
      title,
      content,
      author,
      century
    });

    const savedPoem = await Poem.findById(poem._id)
      .populate('author', 'name');

    res.status(201).json({
      message: 'Poem created successfully!',
      poem: savedPoem
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to create poem',
      error: error.message
    });
  }
});

// UPDATE a poem (admin only)
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { title, content, author, century } = req.body;

    if (author && !mongoose.Types.ObjectId.isValid(author)) {
      return res.status(400).json({
        message: 'Invalid poet ID.'
      });
    }

    if (author) {
      const poet = await Poet.findById(author);

      if (!poet) {
        return res.status(404).json({
          message: 'Author not found.'
        });
      }
    }

    const poem = await Poem.findByIdAndUpdate(
      req.params.id,
      { title, content, author, century },
      { new: true, runValidators: true }
    ).populate('author', 'name');

    if (!poem) {
      return res.status(404).json({
        message: 'Poem not found.'
      });
    }

    res.status(200).json({
      message: 'Poem updated successfully!',
      poem
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to update poem',
      error: error.message
    });
  }
});


// DELETE a poem (only if it has no comments)
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    // Check whether this poem has any comments
    const existingComments = await Comment.exists({
      poem: req.params.id
    });

    if (existingComments) {
      return res.status(409).json({
        message: 'This poem cannot be deleted because it has associated comments.'
      });
    }

    // Delete the poem if no comments exist
    const poem = await Poem.findByIdAndDelete(req.params.id);

    if (!poem) {
      return res.status(404).json({
        message: 'Poem not found.'
      });
    }

    res.status(200).json({
      message: 'Poem deleted successfully!'
    });

  } catch (error) {
    res.status(400).json({
      message: 'Failed to delete poem.',
      error: error.message
    });
  }
});

module.exports = router;
