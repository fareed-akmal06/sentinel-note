const mongoose = require('mongoose');
const { encrypt, decrypt } = require('../utils/crypto');

const noteSchema = new mongoose.Schema({
  // Relates the note directly to a specific user in the database
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  // We'll use this array to store AI-generated tags later
  tags: [{
    type: String
  }],
  // A dedicated field for the Gemini AI summarization text
  aiSummary: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Automatically encrypt content before saving
noteSchema.pre('save', function () {
  if (this.isModified('content') && this.content) {
    if(!this.content.includes(':')) {
      this.content = encrypt(this.content);
    }
  }
  if (this.isModified('aiSummary') && this.aiSummary) {
    if (!this.aiSummary.includes(':')) {
      this.aiSummary = encrypt(this.aiSummary);
    }
  }
});

// Automatically decrypt content when fetching document
noteSchema.post('init', function (doc) {
  if (doc.content) {
    doc.content = decrypt(doc.content);
  }
  if (doc.aiSummary) {
    doc.aiSummary = decrypt(doc.aiSummary);
  }
});

module.exports = mongoose.model('Note', noteSchema);