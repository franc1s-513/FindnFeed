const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { readJSON, writeJSON } = require('../utils/storage');

const JWT_SECRET = 'nexus_ksrce_secret_2024';
const DOMAIN = '@ksrce.ac.in';

function detectRole(email) {
  const local = email.split('@')[0];
  return local.startsWith('admin.') ? 'admin' : 'student';
}

function getInitials(email) {
  const local = email.split('@')[0].replace('admin.', '');
  const parts = local.split(/[._-]/);
  return parts.slice(0, 2).map(p => p[0]?.toUpperCase()).join('') || local[0].toUpperCase();
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, department } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
    if (!email.endsWith(DOMAIN)) return res.status(400).json({ message: `Only ${DOMAIN} emails are allowed.` });

    const users = readJSON('users.json');
    if (users.find(u => u.email === email)) {
      return res.status(409).json({ message: 'Email already registered.' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const newUser = {
      id: `u_${Date.now()}`,
      email,
      password: hashed,
      name: name || email.split('@')[0],
      department: department || 'General',
      role: detectRole(email),
      initials: getInitials(email),
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    writeJSON('users.json', users);

    const { password: _, ...safeUser } = newUser;
    const token = jwt.sign({ id: newUser.id, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ user: safeUser, token });
  } catch (err) {
    res.status(500).json({ message: 'Server error during registration.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
    if (!email.endsWith(DOMAIN)) return res.status(400).json({ message: `Only ${DOMAIN} emails are allowed.` });

    const users = readJSON('users.json');
    const user = users.find(u => u.email === email);
    if (!user) return res.status(404).json({ message: 'No account found. Please register first.' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Incorrect password.' });

    const { password: _, ...safeUser } = user;
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ user: safeUser, token });
  } catch (err) {
    res.status(500).json({ message: 'Server error during login.' });
  }
});

// GET /api/auth/me  (validate token)
router.get('/me', (req, res) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const payload = jwt.verify(auth.split(' ')[1], JWT_SECRET);
    const users = readJSON('users.json');
    const user = users.find(u => u.id === payload.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { password: _, ...safeUser } = user;
    res.json({ user: safeUser });
  } catch {
    res.status(401).json({ message: 'Token expired or invalid' });
  }
});

module.exports = router;
