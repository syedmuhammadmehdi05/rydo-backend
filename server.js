const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// --- TEST BLOCK 1: STARTUP VERIFICATION ---
console.log('\n--- SYSTEM STARTUP CHECK ---');
console.log('SUPABASE_URL:', process.env.SUPABASE_URL ? 'LOADED' : 'MISSING ❌');
console.log('SUPABASE_KEY:', process.env.SUPABASE_KEY ? 'LOADED' : 'MISSING ❌');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'LOADED' : 'MISSING ❌');
console.log('----------------------------\n');

// Middleware
app.use(cors());
app.use(express.json());

// --- TEST BLOCK 2: REQUEST LOGGER ---
// This will show you in CMD exactly when the frontend talks to the backend
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} request to ${req.url}`);
    if (Object.keys(req.body).length > 0) {
        console.log('Body Payload:', req.body);
    }
    next();
});

// Modular Routes
const authRoutes = require('./routes/auth.js');
const rideRoutes = require('./routes/rides.js');

// Route Mapping
app.use('/api/auth', authRoutes);
app.use('/api/rides', rideRoutes);

// Health Check
app.get('/', (req, res) => res.send('RYDO_SYSTEM_ONLINE'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`\x1b[36m%s\x1b[0m`, `[SYSTEM] Rydo Backend initialized on port ${PORT}`);
});