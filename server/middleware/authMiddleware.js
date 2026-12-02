// server/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  // Get token from HTTP Authorization header (Format: "Bearer <token>")
  const authHeader = req.header('Authorization');
  const token = authHeader && authHeader.split(' ')[1];

  // If no token provided
  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    // Verify token using secret key from .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Attach user payload (userId) to request object
    req.user = decoded;
    
    // Pass control to the next route handler
    next();
  } catch (error) {
    res.status(403).json({ message: 'Invalid or expired token.' });
  }
};