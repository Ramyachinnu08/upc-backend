// =============================================
// UNIQUE POWER CORP - MAIN SERVER
// =============================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const contactRoute = require('./routes/contact');
const brochureRoute = require('./routes/brochure');

const app = express();
const PORT = process.env.PORT;

// ── CORS ──────────────────────────────────────
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
  credentials: false,
}));

// ── BODY PARSER ───────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── RATE LIMITER ──────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { success: false, message: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

// ── ROUTES ────────────────────────────────────
app.use('/api/contact', contactRoute);
app.use('/api/brochure', brochureRoute);

// ── HEALTH CHECK ──────────────────────────────
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Unique Power Corp API is running',
    version: '1.0.0'
  });
});

// ── START SERVER ──────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ UPC Backend running on port ${PORT}`);
});
