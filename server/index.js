const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes');
``
const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all incoming origins (or explicitly specify origin)
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

// Middleware
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

// DB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('📁 MongoDB connected successfully.'))
  .catch((err) => console.error('❌ Database connection error:', err));

app.get('/', (req, res) => {
  res.send('Hello from Sentinel Note Server! The shield is active. 🛡️');
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running smoothly on http://localhost:${PORT}`);
});