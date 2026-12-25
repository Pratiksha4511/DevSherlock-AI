import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const SESSION_COOKIE = 'devsherlock_session';
const JWT_ISSUER = 'devsherlock-ai';
const JWT_AUDIENCE = 'devsherlock-client';
const SESSION_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api',
    maxAge: SESSION_MAX_AGE
  };
}

export function setSessionCookie(res, user) {
  const token = jwt.sign(
    { sub: user._id.toString(), ver: user.tokenVersion },
    process.env.JWT_SECRET,
    { expiresIn: '7d', issuer: JWT_ISSUER, audience: JWT_AUDIENCE }
  );
  res.cookie(SESSION_COOKIE, token, getSessionCookieOptions());
}

export function clearSessionCookie(res) {
  const options = getSessionCookieOptions();
  delete options.maxAge;
  res.clearCookie(SESSION_COOKIE, options);
}

export async function requireAuth(req, res, next) {
  if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32) {
    return res.status(503).json({ message: 'Authentication is not configured on the server' });
  }

  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE
    });
  } catch {
    return res.status(401).json({ message: 'Authentication required' });
  }

  if (typeof payload === 'string' || typeof payload.sub !== 'string') {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const user = await User.findById(payload.sub).select('_id username tokenVersion');
    if (!user || payload.ver !== user.tokenVersion) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error(`Session lookup failed (${error.name || 'Error'}).`);
    return res.status(500).json({ message: 'Unable to verify the current session' });
  }
}
