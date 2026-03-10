const express = require('express');
const { PrismaClient } = require('@prisma/client');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3003;

const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';

app.use(cors());
app.use(express.json());

// Routes
// 1. Add item to cart
app.post('/cart', async (req, res) => {
  const { userId, productId, quantity } = req.body;

  try {
    // Inter-service call: Check stock in Product Service
    console.log(`[Cart Service] Checking stock for product ${productId} via Product Service...`);
    const productResponse = await axios.get(`${PRODUCT_SERVICE_URL}/products/${productId}`);
    const product = productResponse.data;

    if (product.stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock in Product Service' });
    }

    const cartItem = await prisma.cartItem.upsert({
      where: { userId_productId: { userId, productId } },
      update: { quantity: { increment: quantity } },
      create: { userId, productId, quantity },
    });

    res.status(200).json(cartItem);
  } catch (error) {
    console.error(`[Cart Service] Error: ${error.message}`);
    res.status(500).json({ error: 'Failed to add item to cart', details: error.message });
  }
});

// 2. Get cart items by userId
app.get('/cart/:userId', async (req, res) => {
  const { userId } = req.params;
  const items = await prisma.cartItem.findMany({
    where: { userId: parseInt(userId) },
  });
  res.json(items);
});

// 3. Clear cart (called by Order Service)
app.delete('/cart/:userId', async (req, res) => {
  const { userId } = req.params;
  await prisma.cartItem.deleteMany({
    where: { userId: parseInt(userId) },
  });
  console.log(`[Cart Service] Cleared cart for user ${userId}`);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Cart Service running on port ${PORT}`);
});
