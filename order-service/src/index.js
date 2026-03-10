const express = require('express');
const { PrismaClient } = require('@prisma/client');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3004;

const CART_SERVICE_URL = process.env.CART_SERVICE_URL || 'http://localhost:3003';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';

app.use(cors());
app.use(express.json());

// Routes
// 1. Create Order (Checkout)
app.post('/orders', async (req, res) => {
  const { userId } = req.body;

  try {
    // 1. Fetch cart items from Cart Service
    console.log(`[Order Service] Fetching cart for user ${userId} from Cart Service...`);
    const cartResponse = await axios.get(`${CART_SERVICE_URL}/cart/${userId}`);
    const cartItems = cartResponse.data;

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // 2. Calculate total and check/reduce stock for each item
    let total = 0;
    const orderItemsData = [];

    for (const item of cartItems) {
      // Fetch product details
      const productResponse = await axios.get(`${PRODUCT_SERVICE_URL}/products/${item.productId}`);
      const product = productResponse.data;

      // Reduce stock in Product Service
      await axios.patch(`${PRODUCT_SERVICE_URL}/products/${item.productId}/reduce-stock`, {
        quantity: item.quantity,
      });

      total += product.price * item.quantity;
      orderItemsData.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
      });
    }

    // 3. Create Order record
    const order = await prisma.order.create({
      data: {
        userId,
        total,
        items: {
          create: orderItemsData,
        },
      },
      include: { items: true },
    });

    // 4. Clear cart in Cart Service
    await axios.delete(`${CART_SERVICE_URL}/cart/${userId}`);

    console.log(`[Order Service] Order ${order.id} created successfully for user ${userId}`);
    res.status(201).json(order);
  } catch (error) {
    console.error(`[Order Service] Error: ${error.response?.data?.error || error.message}`);
    res.status(500).json({ error: 'Order placement failed', details: error.message });
  }
});

// 2. Get user orders
app.get('/orders/:userId', async (req, res) => {
  const { userId } = req.params;
  const orders = await prisma.order.findMany({
    where: { userId: parseInt(userId) },
    include: { items: true },
  });
  res.json(orders);
});

app.listen(PORT, () => {
  console.log(`Order Service running on port ${PORT}`);
});
