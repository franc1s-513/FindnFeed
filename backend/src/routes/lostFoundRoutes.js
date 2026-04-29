const express = require('express');
const router = express.Router();

const items = [
  { id: 1, title: 'Black Wallet', description: 'Found near library entrance. Contains some cash and ID card.', location: 'Main Library', date: '2024-04-28', type: 'found', category: 'ID Card', status: 'active', images: [] },
  { id: 2, title: 'Calculated FX-991EX', description: 'Left in Room 302. Please verify with roll number.', location: 'Room 302', date: '2024-04-27', type: 'lost', category: 'Electronics', status: 'active', images: [] },
];

router.get('/', (req, res) => {
  res.json(items);
});

router.post('/', (req, res) => {
  const newItem = {
    ...req.body,
    id: items.length + 1,
    status: 'active',
    createdAt: new Date().toISOString()
  };
  items.push(newItem);
  res.status(201).json(newItem);
});

router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const item = items.find(i => i.id == id);
  if (item) {
    item.status = req.body.status || item.status;
    res.json(item);
  } else {
    res.status(404).json({ message: 'Item not found' });
  }
});

module.exports = router;
