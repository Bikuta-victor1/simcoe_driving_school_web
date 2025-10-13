// Basic Express server that exposes /api/auth endpoints.
// Comments explain each step like you're new to Express.

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRouter from './routes/auth.js';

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

// 5) 404 fallback (good practice)
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 API running on http://localhost:${PORT}`);
});
