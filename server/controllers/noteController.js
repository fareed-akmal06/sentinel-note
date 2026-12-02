// server/controllers/noteController.js
const Note = require('../models/Note');
const { generateNoteSummary, generateNoteTags, generateNoteFlashcards } = require('../services/aiService');
const { decrypt } = require('../utils/crypto');

// 1. CREATE A NOTE
exports.createNote = async (req, res) => {
  try {
    const { title, content, tags } = req.body;

    const newNote = new Note({
      userId: req.user.userId, // Pulled straight from JWT token by authMiddleware
      title,
      content,
      tags: tags || []
    });

    const savedNote = await newNote.save();

    const noteObj = savedNote.toObject();
    noteObj.content = content;
    
    res.status(201).json(savedNote);
  } catch (error) {
    res.status(500).json({ message: 'Error creating note', error: error.message });
  }
};

// 2. GET ALL NOTES FOR LOGGED-IN USER
exports.getUserNotes = async (req, res) => {
  try {
    const { search, tag } = req.query;
    let query = { userId: req.user.userId };

    if (tag) query.tags = tag;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const notes = await Note.find(query).sort({ createdAt: -1 });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notes', error: error.message });
  }
};

// 3. SUMMARIZE A NOTE WITH GEMINI
exports.summarizeNote = async (req, res) => {
  try {
    const { id } = req.params;

    // Fetch the note ensuring it belongs to the logged-in user
    const note = await Note.findOne({ _id: id, userId: req.user.userId });
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Call Gemini API service
    const summary = await generateNoteSummary(note.content);

    // Save summary into DB
    note.aiSummary = summary;
    note.updatedAt = Date.now();
    await note.save();

    const noteObj = note.toObject();
    noteObj.content = plainContent;
    noteObj.aiSummary = summary;

    res.json({
      message: 'Summary generated successfully!',
      aiSummary: summary,
      note: noteObj,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to summarize note',
      error: error.message,
    });
  }
};

// 4. AUTO-GENERATE TAGS FOR A NOTE
exports.autoTagNote = async (req, res) => {
  try {
    const { id } = req.params;
    const note = await Note.findOne({ _id: id, userId: req.user.userId });

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    const plainContent = note.content;
    const newTags = await generateNoteTags(plainContent);

    // Merge new tags without duplicates
    note.tags = Array.from(new Set([...note.tags, ...newTags]));
    note.updatedAt = Date.now();
    await note.save();

    const noteObj = note.toObject();
    noteObj.content = plainContent;
    if (noteObj.aiSummary) {
      noteObj.aiSummary = decrypt(noteObj.aiSummary);
    }

    res.json({
      message: 'Tags generated successfully!',
      tags: note.tags,
      note: noteObj,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to generate tags',
      error: error.message,
    });
  }
};

// 5. GENERATE FLASHCARDS FROM A NOTE
exports.getFlashcards = async (req, res) => {
  try {
    const { id } = req.params;
    const note = await Note.findOne({ _id: id, userId: req.user.userId });

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    const flashcards = await generateNoteFlashcards(note.content);

    res.json({
      message: 'Flashcards generated successfully!',
      flashcards,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to generate flashcards',
      error: error.message,
    });
  }
};

// 6. UPDATE A NOTE
exports.updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, tags } = req.body;

    const note = await Note.findOne({ _id: id, userId: req.user.userId });
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (tags !== undefined) note.tags = tags;
    note.updatedAt = Date.now();

    await note.save();

    // Re-decrypt for immediate UI response
    const noteObj = note.toObject();
    noteObj.content = content !== undefined ? content : decrypt(noteObj.content); 
    if(noteObj.aiSummary) {
      noteObj.aiSummary = decrypt(noteObj.aiSummary);
    }

    res.json({ message: 'Note updated successfully', note: noteObj });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update note', error: error.message });
  }
};

// 7. DELETE A NOTE
exports.deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    const note = await Note.findOneAndDelete({ _id: id, userId: req.user.userId });

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json({ message: 'Note deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete note', error: error.message });
  }
};