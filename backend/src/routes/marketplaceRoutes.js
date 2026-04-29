const express = require('express');
const router = express.Router();

const listings = [
  { id: 1, title: 'Engineering Graphics Set', description: 'Complete set of drafter, clips, and sheets. Barely used.', price: 450, category: 'Lab Equipment', condition: 'Like New', type: 'For Sale', images: [] },
  { id: 2, title: 'Compiler Design Textbook', description: '6th Edition, helpful for semester exams. Negotiable price.', price: 300, category: 'Textbooks', condition: 'Good', type: 'For Sale', images: [] },
];

router.get('/', (req, res) => {
  res.json(listings);
});

router.post('/', (req, res) => {
  const newListing = {
    ...req.body,
    id: listings.length + 1,
    createdAt: new Date().toISOString()
  };
  listings.push(newListing);
  res.status(201).json(newListing);
});

module.exports = router;
