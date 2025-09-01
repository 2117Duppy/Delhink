const express = require('express');
const connectMongoDB = require('./db/mongo');
const pg = require('./db/pg');
const dotenv = require('dotenv');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');

// Routes
const opdRoutes = require('./routes/opdRoutes');
const bedAdmissionRoutes = require('./routes/bedAdmissionRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const patientRoutes = require('./routes/patientRoutes');
const adminRoutes = require('./routes/adminRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const directoryRoutes = require('./routes/directoryRoutes');
const authRoutes = require('./routes/authRoutes');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// -------------------- MIDDLEWARE -------------------- //

// Enable CORS
app.use(cors());

// Security headers
app.use(helmet());

// Logger (HTTP request logger)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// -------------------- DATABASE CONNECTIONS -------------------- //

(async () => {
  try {
    // Connect to MongoDB
    await connectMongoDB();
    console.log('MongoDB connected successfully');

    // Test PostgreSQL connection
    const result = await pg.query('SELECT NOW()');
    console.log('PostgreSQL connected at', result.rows[0].now);
  } catch (err) {
    console.error('Database connection failed:', err);
    process.exit(1);
  }
})();

// -------------------- ROUTES -------------------- //

app.get('/', (req, res) => {
  res.send('Hello from Delhi Hospital Backend!');
});

// API Routes
app.use('/api/opd', opdRoutes);
app.use('/api/beds', bedAdmissionRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/directory', directoryRoutes);
app.use('/api/auth', authRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ msg: 'Endpoint not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ msg: 'Server Error', error: err.message });
});

// -------------------- START SERVER -------------------- //

app.listen(port, () => {
  console.log(`Backend listening at http://localhost:${port}`);
});
