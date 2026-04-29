const jwt = require('jsonwebtoken');
const { readJSON } = require('../utils/storage');

const JWT_SECRET = 'nexus_ksrce_secret_2024';

function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const payload = jwt.verify(auth.split(' ')[1], JWT_SECRET);
    const users = readJSON('users.json');
    const user = users.find(u => u.id === payload.id);
    if (!user) return res.status(401).json({ message: 'User not found' });
    const { password: _, ...safeUser } = user;
    req.user = safeUser;
    next();
  } catch {
    res.status(401).json({ message: 'Token expired or invalid' });
  }
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
    next();
  });
}

module.exports = { requireAuth, requireAdmin };
