// Basic Express server that exposes /api/auth endpoints.
// Comments explain each step like you're new to Express.

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRouter from './router/auth.js';
import studentsRouter from './router/students.js';
// ✅ Very small JWT verify middleware (beginner-friendly)
import jwt from 'jsonwebtoken';


const app = express();

// 1) Allow the Vite dev server to call this API from the browser during development.
app.use(cors({
  origin: ['http://localhost:5173'], // Vite default
  credentials: true,
}));

// 2) Parse JSON request bodies (so we can read req.body)
app.use(express.json());

// 3) Connect to MongoDB once, at startup.
const { MONGODB_URI, PORT = 4000 } = process.env;
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// 4) Route registration (keeps index.js small and clean)
app.use('/api/auth', authRouter);
app.use('/api/students', studentsRouter);

app.get('/api/health', (req, res) => {
    res.json({ ok: true, service: 'student-management-api' });
  });

// 5) 404 fallback (good practice)
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});


app.listen(PORT, () => {
  console.log(`🚀 API running on http://localhost:${PORT}`);
});

function requireAuth(req, res, next) {
    // Expect "Authorization: Bearer <token>"
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  
    if (!token) return res.status(401).json({ error: 'Missing token' });
  
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = payload; // { sub, email, role, iat, exp }
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }
  
  // ✅ Simple endpoint to confirm the token works
  app.get('/api/auth/me', requireAuth, (req, res) => {
    // Return minimal user info from token
    res.json({ ok: true, user: { id: req.user.sub, email: req.user.email, role: req.user.role } });
  });