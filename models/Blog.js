const mongoose = require('mongoose');

// Mongoose schema for Blog posts
const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,  // title is required
    trim: true       // define trimming whitespace
  },
  body: {
    type: String,
    required: true   // body is required
  },
  author: {
    type: String,
    default: 'Anonymous'  // If author is not specified, it will be "Anonymous"
  }
}, {
  timestamps: true  // Automatically adds createdAt and updatedAt
});

// exporting the Blog model
module.exports = mongoose.model('Blog', blogSchema);
