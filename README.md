# Microservices E-commerce Demo

A simple, realistic e-commerce backend built with a microservices architecture to demonstrate core concepts like independent services, inter-service communication, and API Gateway pattern.

## Tech Stack
- **Backend**: Node.js + Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL (Neon.tech recommended)
- **Communication**: HTTP/REST (Axios)

## Project Structure
- `user-service` (Port 3001): User registration and profiles.
- `product-service` (Port 3002): Product catalog and stock management.
- `cart-service` (Port 3003): Shopping cart (calls Product Service for stock).
- `order-service` (Port 3004): Order processing (calls Cart and Product services).
- `api-gateway` (Port 3000): Unified entry point for all services.

## Prerequisites
- Node.js (Latest LTS)
- PostgreSQL Database (e.g., from [Neon.tech](https://neon.tech/))

## Setup Instructions

### 1. Database Setup
Create 4 separate databases or use one database with different connection strings for each service.
Create a `.env` file in **each** service directory (`user-service`, `product-service`, `cart-service`, `order-service`):

```env
DATABASE_URL="postgres://user:password@host/dbname?sslmode=require"
PORT=300x # 3001, 3002, 3003, or 3004
```

*Note: For `cart-service` and `order-service`, also add service URLs if not running on defaults:*
```env
PRODUCT_SERVICE_URL="http://localhost:3002"
CART_SERVICE_URL="http://localhost:3003"
```

### 2. Install Dependencies & Generate Prisma
Run the following in each service directory:
```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
```

### 3. Start Services
Open 5 terminals and run `npm start` (or `node src/index.js`) in each:
- `api-gateway`
- `user-service`
- `product-service`
- `cart-service`
- `order-service`

## Demo Flow (Using API Gateway - Port 3000)

### 1. Register a User
```bash
curl -X POST http://localhost:3000/users -H "Content-Type: application/json" -d '{"name": "John Doe", "email": "john@example.com"}'
```

### 2. Add Products (Admin/Demo)
```bash
curl -X POST http://localhost:3000/products -H "Content-Type: application/json" -d '{"name": "Laptop", "description": "High-end gaming laptop", "price": 1200, "stock": 10}'
```

### 3. Add to Cart
```bash
curl -X POST http://localhost:3000/cart -H "Content-Type: application/json" -d '{"userId": 1, "productId": 1, "quantity": 1}'
```

### 4. Checkout / Place Order
```bash
curl -X POST http://localhost:3000/orders -H "Content-Type: application/json" -d '{"userId": 1}'
```

## Key Microservices Concepts Demonstrated
1. **Independent Data Storage**: Each service has its own database/schema via Prisma.
2. **Inter-Service Communication**: `Cart -> Product` (Stock check) and `Order -> Cart/Product` (Checkout flow) via HTTP/REST.
3. **API Gateway**: Provides a single entry point, hiding internal service ports.
4. **Loose Coupling**: Services only know about each other's APIs, not their internal logic or databases.
