const express = require('express');
const router = express.Router();
const { readJSON, writeJSON } = require('../utils/storage');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// GET /api/canteen/menu
router.get('/menu', (req, res) => {
  res.json(readJSON('menu.json'));
});

// POST /api/canteen/menu  (admin only)
router.post('/menu', requireAdmin, (req, res) => {
  const menu = readJSON('menu.json');
  const item = { id: `m_${Date.now()}`, ...req.body, available: true };
  menu.push(item);
  writeJSON('menu.json', menu);
  res.status(201).json(item);
});

// PATCH /api/canteen/menu/:id  (admin only)
router.patch('/menu/:id', requireAdmin, (req, res) => {
  const menu = readJSON('menu.json');
  const idx = menu.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Item not found' });
  menu[idx] = { ...menu[idx], ...req.body };
  writeJSON('menu.json', menu);
  res.json(menu[idx]);
});

// DELETE /api/canteen/menu/:id  (admin only)
router.delete('/menu/:id', requireAdmin, (req, res) => {
  const menu = readJSON('menu.json');
  const filtered = menu.filter(i => i.id !== req.params.id);
  writeJSON('menu.json', filtered);
  res.json({ message: 'Deleted' });
});

// GET /api/canteen/orders
router.get('/orders', requireAuth, (req, res) => {
  const orders = readJSON('orders.json');
  if (req.user.role === 'admin') return res.json(orders);
  res.json(orders.filter(o => o.userId === req.user.id));
});

// POST /api/canteen/orders
router.post('/orders', requireAuth, (req, res) => {
  const orders = readJSON('orders.json');
  const newOrder = {
    id: `ORD-${Date.now()}`,
    userId: req.user.id,
    userEmail: req.user.email,
    ...req.body,
    status: 'Placed',
    placedAt: new Date().toISOString(),
  };
  orders.push(newOrder);
  writeJSON('orders.json', orders);
  res.status(201).json(newOrder);
});

// PATCH /api/canteen/orders/:id/status  (admin only)
router.patch('/orders/:id/status', requireAdmin, (req, res) => {
  const orders = readJSON('orders.json');
  const idx = orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Order not found' });
  orders[idx].status = req.body.status;
  orders[idx].updatedAt = new Date().toISOString();
  writeJSON('orders.json', orders);
  res.json(orders[idx]);
});

module.exports = router;
