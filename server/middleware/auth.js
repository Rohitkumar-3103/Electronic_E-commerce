import { verifyJwt } from '../utils/jwt.js';

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const payload = verifyJwt(token);
  if (!payload?.id) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  req.auth = payload;
  return next();
}

export function requireAdmin(req, res, next) {
  if (req.auth?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  return next();
}

export function requireSelfOrAdmin(req, res, next) {
  const isOwner = String(req.auth?.id) === String(req.params.id);
  const isAdmin = req.auth?.role === 'admin';
  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: 'Not authorized to modify this user' });
  }
  return next();
}
