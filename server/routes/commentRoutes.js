
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Comment = require('../models/Comment');
const User = require('../models/User');
const Poem = require('../models/Poem');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

// GET all comments
router.get('/', async (req, res) => {
  try {
    const comments = await Comment.find()
      .populate('user', 'username')
      .populate('poem', 'title')
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    res.status(500).json({
      message: 'Error retrieving comments',
      error: error.message
    });
  }
});

// POST a new comment
router.post('/', async (req, res) => {
  try {
    // Check whether the user is logged in
    if (!req.session.userId) {
      return res.status(401).json({
        message: 'Please log in to post a comment.'
      });
    }

    const { poemId, content } = req.body;

    // Validate comment content
    if (typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({
        message: 'Please enter a comment.'
      });
    }

    if (content.trim().length > 1000) {
      return res.status(400).json({
        message: 'Comment cannot exceed 1000 characters.'
      });
    }

    // Get the authenticated user from the session
    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.status(401).json({
        message: 'User not found. Please log in again.'
      });
    }

    // Validate optional poem ID
    if (poemId) {
      if (!mongoose.Types.ObjectId.isValid(poemId)) {
        return res.status(400).json({
          message: 'Invalid poem ID.'
        });
      }

      const poem = await Poem.findById(poemId);

      if (!poem) {
        return res.status(404).json({
          message: 'Poem not found.'
        });
      }
    }

    // Create comment using the authenticated user's ID
    const comment = new Comment({
      user: user._id,
      poem: poemId || undefined,
      content: content.trim()
    });

    await comment.save();

    // Return saved comment with user and poem information
    const savedComment = await Comment.findById(comment._id)
      .populate('user', 'username')
      .populate('poem', 'title');

    res.status(201).json({
      message: 'Comment submitted successfully!',
      comment: savedComment
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error submitting comment',
      error: error.message
    });
  }
});

// DELETE a comment (admin only)
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    // Validate comment ID
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid comment ID.'
      });
    }

    // Find and delete the comment
    const comment = await Comment.findByIdAndDelete(req.params.id);

    if (!comment) {
      return res.status(404).json({
        message: 'Comment not found.'
      });
    }

    res.status(200).json({
      message: 'Comment deleted successfully!'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Failed to delete comment.',
      error: error.message
    });
  }
});

module.exports = router;


