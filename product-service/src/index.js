const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');
require('dotenv').config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// Routes
// 1. List all products
app.get('/products', async (req, res) => {
  const products = await prisma.product.findMany();
  res.json(products);
});

// 2. Get product by ID
app.get('/products/:id', async (req, res) => {
  const { id } = req.params;
  const product = await prisma.product.findUnique({
    where: { id: parseInt(id) },
  });
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// 3. Create product (Demo purposes)
app.post('/products', async (req, res) => {
  const { name, description, price, stock } = req.body;
  try {
    const product = await prisma.product.create({
      data: { name, description, price, stock },
    });
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create product' });
  }
});

// 4. Reduce stock (called by Order Service)
app.patch('/products/:id/reduce-stock', async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;
  try {
    const product = await prisma.product.findUnique({ where: { id: parseInt(id) } });
    if (!product || product.stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock or product not found' });
    }

    const updatedProduct = await prisma.product.update({
      where: { id: parseInt(id) },
      data: { stock: product.stock - quantity },
    });
    console.log(`[Product Service] Reduced stock for ${product.name} by ${quantity}`);
    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update stock' });
  }
});

app.listen(PORT, () => {
  console.log(`Product Service running on port ${PORT}`);
});
