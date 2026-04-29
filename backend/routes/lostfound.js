const express = require('express');
const router = express.Router();
const { readJSON, writeJSON } = require('../utils/storage');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// GET /api/lostfound
router.get('/', (req, res) => {
  const items = readJSON('lostfound.json');
  res.json(items);
});

// POST /api/lostfound
router.post('/', requireAuth, (req, res) => {
  const items = readJSON('lostfound.json');
  const newItem = {
    id: `LF-${Date.now()}`,
    userId: req.user.id,
    userEmail: req.user.email,
    ...req.body,
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  items.unshift(newItem);
  writeJSON('lostfound.json', items);
  res.status(201).json(newItem);
});

// PATCH /api/lostfound/:id  (claim or admin update)
router.patch('/:id', requireAuth, (req, res) => {
  const items = readJSON('lostfound.json');
  const idx = items.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Item not found' });
  items[idx] = { ...items[idx], ...req.body, updatedAt: new Date().toISOString() };
  writeJSON('lostfound.json', items);
  res.json(items[idx]);
});

// DELETE /api/lostfound/:id  (admin only)
router.delete('/:id', requireAdmin, (req, res) => {
  const items = readJSON('lostfound.json');
  writeJSON('lostfound.json', items.filter(i => i.id !== req.params.id));
  res.json({ message: 'Deleted' });
});

module.exports = router;
