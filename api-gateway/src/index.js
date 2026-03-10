const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

// Simple routing to microservices
const routes = {
  '/users': 'http://localhost:3001',
  '/products': 'http://localhost:3002',
  '/cart': 'http://localhost:3003',
  '/orders': 'http://localhost:3004',
};

Object.entries(routes).forEach(([path, target]) => {
  app.use(path, createProxyMiddleware({
    target,
    changeOrigin: true,
    // Add path rewrite if needed, e.g., if /users in gateway should go to / in user-service
    // but here we keep them the same for simplicity.
  }));
});

app.get('/', (req, res) => {
  res.send('E-commerce API Gateway is running');
});

app.listen(PORT, () => {
  console.log(`API Gateway running on http://localhost:${PORT}`);
});
