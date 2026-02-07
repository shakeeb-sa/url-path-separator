require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// --- 1. PRO-DATABASE CONNECTION (Vercel Stable Pattern) ---
const MONGO_URI = process.env.MONGO_URI;

// Disable Mongoose buffering so we get immediate errors if the DB is down
mongoose.set('bufferCommands', false);

let isConnected = false;

const connectDB = async () => {
    if (isConnected) return;
    
    try {
        const db = await mongoose.connect(MONGO_URI, {
            serverSelectionTimeoutMS: 5000, // Timeout after 5 seconds
        });
        isConnected = db.connections[0].readyState;
        console.log("🚀 MongoDB Connected successfully");
    } catch (err) {
        console.error("❌ MongoDB Connection Error:", err.message);
        // We don't exit the process here so Vercel can try again on the next request
    }
};

// --- 2. THE CONNECTION GUARD (Crucial for Serverless) ---
// This middleware ensures the DB is connected BEFORE any route is executed
app.use(async (req, res, next) => {
    await connectDB();
    next();
});

// --- 3. Routes ---
app.get('/', (req, res) => {
    res.send(`PathSeparator API is Online. DB Connected: ${isConnected ? 'Yes' : 'No'}`);
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/inventory', require('./routes/inventoryRoutes'));

// --- 4. Global Error Handler ---
app.use((err, req, res, next) => {
    console.error("SERVER ERROR:", err.stack);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
});

// --- 5. START / EXPORT ---
// Only listen on a port if we are running locally
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`🚀 Local Server running on http://localhost:${PORT}`);
    });
}

// Export the app for Vercel's serverless handler
module.exports = app;