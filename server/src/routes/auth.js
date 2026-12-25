import express from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import User from '../models/User.js';
import {
  clearSessionCookie,
  requireAuth,
  setSessionCookie
} from '../middleware/auth.js';

const router = express.Router();
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Try again later.' }
});

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    username: user.username
  };
}

function hasSessionSecret(res) {
  if (process.env.JWT_SECRET && Buffer.byteLength(process.env.JWT_SECRET) >= 32) {
    return true;
  }

  res.status(503).json({ message: 'Authentication is not configured on the server' });
  return false;
}

router.post('/register', authRateLimit, async (req, res) => {
  if (!hasSessionSecret(res)) return;
  if (!isObject(req.body)) {
    return res.status(400).json({ message: 'A JSON object is required' });
  }

  const username = typeof req.body.username === 'string'
    ? req.body.username.trim().toLowerCase()
    : '';
  const password = req.body.password;

  if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
    return res.status(400).json({
      message: 'Username must be 3-30 characters using letters, numbers, dots, underscores, or hyphens'
    });
  }

  if (typeof password !== 'string' ||
      password.length < 12 ||
      Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({
      message: 'Password must be at least 12 characters and no more than 72 UTF-8 bytes'
    });
  }

  try {
    const user = await User.create({
      username,
      passwordHash: await bcrypt.hash(password, 12)
    });

    setSessionCookie(res, user);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'That username is already registered' });
    }

    console.error(`User registration failed (${error.name || 'Error'}).`);
    return res.status(500).json({ message: 'Unable to register this account' });
  }
});

router.post('/login', authRateLimit, async (req, res) => {
  if (!hasSessionSecret(res)) return;
  if (!isObject(req.body) ||
      typeof req.body.username !== 'string' ||
      typeof req.body.password !== 'string') {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  const username = req.body.username.trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(username) ||
      Buffer.byteLength(req.body.password, 'utf8') > 72) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  try {
    const user = await User.findOne({ username }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    setSessionCookie(res, user);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    console.error(`User login failed (${error.name || 'Error'}).`);
    return res.status(500).json({ message: 'Unable to log in' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.post('/logout', requireAuth, async (req, res) => {
  try {
    await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  } catch (error) {
    console.error(`User logout failed (${error.name || 'Error'}).`);
    return res.status(500).json({ message: 'Unable to sign out' });
  }

  clearSessionCookie(res);
  return res.status(204).end();
});

export default router;
