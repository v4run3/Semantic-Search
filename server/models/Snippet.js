const mongoose = require('mongoose');

const SnippetSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  language: {
    type: String,
    required: true,
    enum: ['javascript', 'typescript', 'python', 'other'],
    default: 'other'
  },
  code: {
    type: String,
    required: true
  },
  embedding: {
    type: [Number], // Array of numbers for our vector
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create index for faster standard queries (optional)
SnippetSchema.index({ title: 'text' });

module.exports = mongoose.model('Snippet', SnippetSchema);
