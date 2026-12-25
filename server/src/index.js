import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import bugRoutes from './routes/bugs.js';
import { connectDB } from './config/db.js';

const inheritedGeminiKey = process.env.GEMINI_API_KEY?.trim();
const dotenvConfig = dotenv.config({
  path: fileURLToPath(new URL('../.env', import.meta.url))
});
const envFileGeminiKey = dotenvConfig.parsed?.GEMINI_API_KEY?.trim();
if (!inheritedGeminiKey && envFileGeminiKey) {
  process.env.GEMINI_API_KEY = envFileGeminiKey;
}
const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
const geminiKeySource = inheritedGeminiKey
  ? 'process environment'
  : envFileGeminiKey
    ? 'server/.env'
    : 'missing';
console.log(
  `Gemini configuration: API key ${hasGeminiKey ? 'available' : 'missing'} (source: ${geminiKeySource}); model: ${process.env.GEMINI_MODEL || 'gemini-helium'}.`
);

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.CLIENT_ORIGIN ||
  'http://localhost:5173,http://127.0.0.1:5173').split(',').map((origin) => origin.trim());

// Middleware
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.includes(origin));
  },
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

// Routes
app.use('/api/bugs', bugRoutes);
app.use('/api/auth', authRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body' });
  }

  console.error(`Unhandled request error (${error.name || 'Error'}).`);
  return res.status(500).json({ message: 'Internal server error' });
});

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32) {
      throw new Error('JWT_SECRET must be configured with at least 32 bytes');
    }

    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Server startup failed while connecting to MongoDB: ${error.message}`);
    process.exitCode = 1;
  }
};

startServer();