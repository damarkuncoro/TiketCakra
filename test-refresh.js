import express from 'express';
const app = express();

// Simulasi router auth
const router = express.Router();

// Test endpoint
router.post('/refresh', (req, res) => {
  res.json({ message: 'Refresh endpoint works!' });
});

router.get('/test', (req, res) => {
  res.json({ message: 'Test endpoint works!' });
});

// Mount router
app.use('/api/auth', router);

// Start server
app.listen(3002, () => {
  console.log('Test server running on http://localhost:3002');
  console.log('Test endpoints:');
  console.log('- GET http://localhost:3002/api/auth/test');
  console.log('- POST http://localhost:3002/api/auth/refresh');
});