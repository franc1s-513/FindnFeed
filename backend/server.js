const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3001;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '5mb' }));

// Routes
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/canteen',     require('./routes/canteen'));
app.use('/api/lostfound',   require('./routes/lostfound'));
app.use('/api/marketplace', require('./routes/marketplace'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.listen(PORT, () => {
  console.log(`\n🚀  NEXUS Backend running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});
