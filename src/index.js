/**
 * Soroban Security Scanner - Main Application
 * Security scanner for Soroban smart contracts with offline functionality
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const scanRoutes = require('./routes/scan');
const historyRoutes = require('./routes/history');
const rulesRoutes = require('./routes/rules');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.stellar.org"],
      workerSrc: ["'self'"],
    },
  },
}));

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files for PWA
app.use(express.static(path.join(__dirname, '../public'), {
  maxAge: '1d',
  etag: true,
  lastModified: true,
}));

// Service worker endpoint
app.get('/sw.js', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/sw.js'));
});

// Manifest endpoint
app.get('/manifest.json', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/manifest.json'));
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'soroban-security-scanner',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    offlineEnabled: true,
  });
});

// API Routes
app.use('/api/scan', scanRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/rules', rulesRoutes);

// Serve main app
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: `Route ${req.path} not found`,
    offline: false,
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message,
    offline: false,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🔍 Soroban Security Scanner running on port ${PORT}`);
  console.log(`📱 Offline functionality enabled`);
  console.log(`🌐 http://localhost:${PORT}`);
});

module.exports = app;
