// server/services/aiService.js
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize the Gemini API client using key from .env
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 1. SUMMARIZE NOTE
exports.generateNoteSummary = async (noteContent) => {
  try {
    // Use gemini-3.5-flash-lite for fast text generation
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

    const prompt = `Summarize the following note into 2-3 concise bullet points or a short brief paragraph. Keep it focused and clear:\n\n${noteContent}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw new Error('Failed to generate summary with Gemini');
  }
};

// 2. GENERATE TAGS
exports.generateNoteTags = async (noteContent) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
    const prompt = `Analyze the note content below and return ONLY a valid JSON array of 3 to 5 relevant lower-case tags (strings). Do not include markdown formatting or extra text.\n\nNote Content:\n${noteContent}`;

    const result = await model.generateContent(prompt);
    const text = (await result.response).text().trim();

    // Clean potential markdown code blocks if returned
    const cleanedText = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Gemini API Tagging Error:', error.message);
    throw new Error('Failed to generate tags with Gemini');
  }
};

// 3. GENERATE FLASHCARDS
exports.generateNoteFlashcards = async (noteContent) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
    const prompt = `Based on the following note, generate 3 study flashcards. Return strictly a JSON array of objects with "question" and "answer" properties. Do not wrap in extra markdown.\n\nNote Content:\n${noteContent}`;

    const result = await model.generateContent(prompt);
    const text = (await result.response).text().trim();

    const cleanedText = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Gemini API Flashcard Error:', error.message);
    throw new Error('Failed to generate flashcards with Gemini');
  }
};