require('dotenv').config();
const express = require('express');
const cors = require('cors');

const contactRoute = require('./routes/contact');
const brochureRoute = require('./routes/brochure');

const app = express();
const PORT = process.env.PORT;

// Trust proxy for Render.com
app.set('trust proxy', 1);

// CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
  credentials: false,
}));

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/contact', contactRoute);
app.use('/api/brochure', brochureRoute);

// Health Check
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Unique Power Corp API is running',
    version: '1.0.0'
  });
});

app.listen(PORT, () => {
  console.log(`✅ UPC Backend running on port ${PORT}`);
});
