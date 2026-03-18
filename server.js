require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const connectDB = require('./database/connection');
const apiRoutes = require('./backend/routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Middleware
app.use(express.json());
app.use(cors());

// Basic Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
    message: 'Too many requests from this IP, please try again after 15 minutes'
});
app.use('/api/', limiter);

// Simple Authentication Placeholder Middleware
const authPlaceholder = (req, res, next) => {
    // In a real app, verify tokens here.
    // For MVP, we just pass through.
    req.user = { id: 'default_user' };
    next();
};

app.use('/api/', authPlaceholder);

// Routes
app.use('/api', apiRoutes);

// Serve static frontend files
app.use(express.static('frontend'));

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
