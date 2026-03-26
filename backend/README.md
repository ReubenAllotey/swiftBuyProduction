# SwiftBuy Backend API

A Node.js/Express backend API for the SwiftBuy e-commerce platform.

## Project Structure

```
backend/
├── config/          # Configuration files
├── controllers/     # Request handlers and business logic
├── middleware/      # Custom middleware functions
├── models/          # Data models and schemas
├── routes/          # API route definitions
├── index.js         # Main application file
├── package.json     # Project dependencies
└── .env.example     # Environment variables template
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file from `.env.example`:
```bash
cp .env.example .env
```

3. Update the `.env` file with your configuration.

## Running the Server

### Development mode (with auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

The server will start on `http://localhost:5000` by default.

## API Endpoints (Supabase-backed CRUD)

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Replace product
- `PATCH /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id` - Replace order
- `PATCH /api/orders/:id` - Update order
- `DELETE /api/orders/:id` - Delete order

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Replace user
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Additional Tables
- `GET|POST /api/sellers`
- `GET|POST /api/categories`
- `GET|POST /api/notifications`
- `GET|POST /api/notification` (alias)
- `GET|POST /api/order-items` (alias: `/api/order_items`)
- `GET|POST /api/payments`
- `GET|POST /api/reviews`
- `GET|POST /api/cart` (alias: `/api/carts`)
- `GET|POST /api/wishlist` (alias: `/api/wishlists`)
- `GET|POST /api/audit-log` (alias: `/api/audit_log`)

All additional tables also support:
- `GET /:id`
- `PUT /:id`
- `PATCH /:id`
- `DELETE /:id`

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout

### Health Check
- `GET /api/health` - Check if backend is running

### Stripe Checkout
- `POST /api/stripe/checkout-session` - Create Stripe hosted checkout session
- `GET /api/stripe/sessions/:id` - Retrieve Stripe checkout session status/details

### Paystack Checkout
- `POST /api/paystack/initialize` - Initialize Paystack transaction and get authorization URL
- `GET /api/paystack/verify/:reference` - Verify Paystack transaction by reference

## Authentication & Route Access

- Public routes:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `POST /api/auth/logout`
  - `GET /api/auth/session` (requires `Authorization: Bearer <token>`)
  - `GET /api/products`
  - `GET /api/categories`
  - `GET /api/health`
- Protected routes:
  - `/api/users`, `/api/sellers`, `/api/orders`, `/api/order-items`, `/api/payments`,
    `/api/reviews`, `/api/cart`, `/api/wishlist`, `/api/notifications`, `/api/audit-log`
- Product/category mutations (`POST`, `PUT`, `PATCH`, `DELETE`) require bearer token.

## Environment Variables

See `.env.example` for all available configuration options.

Required for Supabase CRUD:
- `SUPABASE_URL` (e.g. `https://otoqhncafmuzgrasztno.supabase.co`)
- `SUPABASE_API_KEY` (or `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_ANON_KEY`)

Required for Stripe checkout:
- `STRIPE_SECRET_KEY`
- `STRIPE_CURRENCY` (optional, default `usd`)

Required for Paystack checkout:
- `PAYSTACK_SECRET_KEY`
- `PAYSTACK_DEFAULT_CURRENCY` (optional, default `GHS`)

## Querying & Filtering

Routes forward query parameters to Supabase PostgREST.

Examples:
- `GET /api/products?select=id,name,price&limit=20&order=created_at.desc`
- `GET /api/orders?status=eq.Pending&select=*`
- `GET /api/notifications?user_id=eq.12&is_read=eq.false`

## Next Steps

1. **Connect to a Database**: Currently using in-memory data. Connect to PostgreSQL, MongoDB, or MySQL.
2. **Add Authentication**: Implement JWT tokens for secure API access.
3. **Add Validation**: Use libraries like `joi` or `class-validator` for input validation.
4. **Add Tests**: Set up unit and integration tests with Jest or Mocha.
5. **Add Logging**: Implement logging with libraries like `winston` or `pino`.
6. **Deploy**: Deploy to platforms like Heroku, AWS, or DigitalOcean.

## Technologies

- **Express.js** - Web framework
- **Node.js** - JavaScript runtime
- **CORS** - Cross-origin resource sharing
- **body-parser** - Parse incoming request bodies
- **dotenv** - Environment variable management

## License

MIT
