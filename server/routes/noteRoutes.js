// server/routes/noteRoutes.js
const express = require('express');
const router = express.Router();
const {
  createNote,
  getUserNotes,
  summarizeNote,
  autoTagNote,
  getFlashcards,
  updateNote,
  deleteNote
} = require('../controllers/noteController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, createNote);
router.get('/', authMiddleware, getUserNotes);

// Note Management
router.put('/:id', authMiddleware, updateNote);
router.delete('/:id', authMiddleware, deleteNote);

// AI Features
router.post('/:id/summarize', authMiddleware, summarizeNote);
router.post('/:id/tags', authMiddleware, autoTagNote);
router.get('/:id/flashcards', authMiddleware, getFlashcards);

module.exports = router;