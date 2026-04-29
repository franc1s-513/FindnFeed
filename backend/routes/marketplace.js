const express = require('express');
const router = express.Router();
const { readJSON, writeJSON } = require('../utils/storage');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// GET /api/marketplace
router.get('/', (req, res) => {
  res.json(readJSON('marketplace.json'));
});

// POST /api/marketplace
router.post('/', requireAuth, (req, res) => {
  const listings = readJSON('marketplace.json');
  const newListing = {
    id: `MP-${Date.now()}`,
    sellerId: req.user.id,
    sellerEmail: req.user.email,
    sellerName: req.user.name || req.user.email.split('@')[0],
    ...req.body,
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  listings.unshift(newListing);
  writeJSON('marketplace.json', listings);
  res.status(201).json(newListing);
});

// PATCH /api/marketplace/:id
router.patch('/:id', requireAuth, (req, res) => {
  const listings = readJSON('marketplace.json');
  const idx = listings.findIndex(l => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Listing not found' });
  if (listings[idx].sellerId !== req.user.id && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Forbidden' });
  listings[idx] = { ...listings[idx], ...req.body, updatedAt: new Date().toISOString() };
  writeJSON('marketplace.json', listings);
  res.json(listings[idx]);
});

// DELETE /api/marketplace/:id
router.delete('/:id', requireAuth, (req, res) => {
  const listings = readJSON('marketplace.json');
  const item = listings.find(l => l.id === req.params.id);
  if (!item) return res.status(404).json({ message: 'Not found' });
  if (item.sellerId !== req.user.id && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Forbidden' });
  writeJSON('marketplace.json', listings.filter(l => l.id !== req.params.id));
  res.json({ message: 'Deleted' });
});

module.exports = router;
