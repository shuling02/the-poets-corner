
const mongoose = require('mongoose');

const poemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Poet',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  century: {
    type: String,
    required: true
  },
  publishedYear: {
    type: Number
  },
  featuredMonth: {
    type: Number,
    min: 1,
    max: 12
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Poem', poemSchema);
