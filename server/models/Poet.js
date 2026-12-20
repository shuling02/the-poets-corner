
const mongoose = require('mongoose');

const poetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  biography: {
    type: String,
    required: true
  },
  birthYear: {
    type: Number
  },
  deathYear: {
    type: Number
  },
  nationality: {
    type: String
  },
  image: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Poet', poetSchema);
