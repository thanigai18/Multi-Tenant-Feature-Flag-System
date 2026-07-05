const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000; // Run on port 5000 as default

// Enable CORS with reflected origin and credentials
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());

// Import routes
const authRoutes = require('./routes/authRoutes');
const orgRoutes = require('./routes/orgRoutes');
const flagRoutes = require('./routes/flagRoutes');
const checkRoutes = require('./routes/checkRoutes');

// Mount routes under /api
app.use('/api/auth', authRoutes);
app.use('/api/organizations', orgRoutes);
app.use('/api/flags', flagRoutes);
app.use('/api/features', checkRoutes);

// Root path response (REST API only, no React assets served)
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: "Feature Flag API is running"
  });
});

// Catch-all 404 for missing REST API routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Start Express REST API Server
app.listen(PORT, () => {
  console.log(`REST API Server is running on http://localhost:${PORT}`);
  console.log(`- Base API URL: http://localhost:${PORT}/api`);
});
