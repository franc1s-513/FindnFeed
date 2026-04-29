const express = require('express');
const router = express.Router();

// Mock data (This would come from MongoDB in a real scenario)
const menu = [
  { id: 1, name: 'Samosa', price: 15, emoji: '🥟', prepTime: 5, isVeg: true, available: true },
  { id: 2, name: 'Masala Dosa', price: 50, emoji: '🥞', prepTime: 12, isVeg: true, available: true },
  { id: 3, name: 'Chicken Biryani', price: 120, emoji: '🍗', prepTime: 15, isVeg: false, available: true },
  { id: 4, name: 'Veg Fried Rice', price: 70, emoji: '🍚', prepTime: 10, isVeg: true, available: true },
  { id: 5, name: 'Coffee', price: 20, emoji: '☕', prepTime: 3, isVeg: true, available: true },
  { id: 6, name: 'Fruit Juice', price: 40, emoji: '🥤', prepTime: 7, isVeg: true, available: true },
];

const orders = [];

// Get menu and orders
router.get('/', (req, res) => {
  res.json({ menu, orders });
});

// Place order
router.post('/order', (req, res) => {
  const { items, total, pickupTime } = req.body;
  const newOrder = {
    id: `ORD-${Date.now()}`,
    items,
    total,
    pickupTime,
    status: 'Placed',
    placedAt: new Date().toISOString()
  };
  orders.push(newOrder);
  res.status(201).json(newOrder);
});

module.exports = router;
