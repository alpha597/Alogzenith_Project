require('dotenv').config();
const express      = require('express');
const cors         = require('cors');
const connectDB    = require('./config/database');
const authRoutes   = require('./routes/auth_routes');
const courseRoutes = require('./routes/course_routes');

// Connect to MongoDB
connectDB();

const app  = express();
const port = process.env.PORT || 5000;

// ─── Middlewar
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// ─── Routes 
app.use('/api/auth',    authRoutes);
app.use('/api/courses', courseRoutes);

// Health check
app.get('/', (req, res) => res.json({ message: '✅ AI Course Generator API is running.' }));

// ─── 404 handler ──────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));

// ─── Global error handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error.' });
});

app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});