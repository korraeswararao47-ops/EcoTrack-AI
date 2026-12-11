
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const seedDatabase = require('./utils/seed');

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const forestRoutes = require('./routes/forestRoutes');
const wildlifeRoutes = require('./routes/wildlifeRoutes');
const incidentRoutes = require('./routes/incidentRoutes');
const officerRoutes = require('./routes/officerRoutes');
const patrolRoutes = require('./routes/patrolRoutes');
const inspectionRoutes = require('./routes/inspectionRoutes');
const fireRoutes = require('./routes/fireRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const documentRoutes = require('./routes/documentRoutes');
const gisRoutes = require('./routes/gisRoutes');
const userRoutes = require('./routes/userRoutes');
const reportRoutes = require('./routes/reportRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'EcoTrack AI Backend',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/forests', forestRoutes);
app.use('/api/wildlife', wildlifeRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/officers', officerRoutes);
app.use('/api/patrols', patrolRoutes);
app.use('/api/inspections', inspectionRoutes);
app.use('/api/fires', fireRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/gis', gisRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/ai', aiRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: `Route ${req.originalUrl} not found`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      message: `Duplicate value for ${field}`
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      message: 'Invalid record identifier format'
    });
  }

  if (err.name === 'MulterError') {
    return res.status(400).json({
      message: `File upload error: ${err.message}`
    });
  }

  if (err.message?.includes('Only PDF and image files')) {
    return res.status(400).json({ message: err.message });
  }

  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal server error'
  });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    await seedDatabase(false);

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`EcoTrack AI server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
