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
// We disable language_override because our 'language' field contains programming languages (e.g. 'python'),
// which MongoDB attempts to use for natural language stemming, causing errors.
SnippetSchema.index({ title: 'text' }, { language_override: 'dummy_field' });

module.exports = mongoose.model('Snippet', SnippetSchema);
