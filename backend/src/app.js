const express = require('express');
const cors = require('cors');
const multer = require('multer');
const hotelRoutes = require('./routes/hotelRoutes');
const { uploadsDir } = require('./middleware/upload');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded hotel images directly from the server
app.use('/uploads', express.static(uploadsDir));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mode: process.env.USE_DUMMY_DB !== 'false' ? 'dummy-json' : 'postgresql',
  });
});

app.use('/api/hotels', hotelRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Image size must be 5 MB or less.'
        : err.message;
    return res.status(400).json({ message });
  }

  if (err.message && err.message.includes('image files are allowed')) {
    return res.status(400).json({ message: err.message });
  }

  console.error(err);
  res.status(500).json({ message: 'Internal server error.' });
});

module.exports = app;
