# SwiftBuy Database Design

## Overview
SwiftBuy is a multi-vendor e-commerce platform. This document outlines the complete database schema.

## Database Diagram

```
┌─────────────────┐
│     Users       │
├─────────────────┤
│ id (PK)         │
│ email           │
│ password_hash   │
│ name            │
│ username        │
│ phone           │
│ role            │
│ created_at      │
│ updated_at      │
└─────────────────┘
         │
         ├──────────────┬─────────────┬──────────────┐
         │              │             │              │
         ▼              ▼             ▼              ▼
    ┌────────────┐ ┌────────────┐ ┌─────────────┐ ┌──────────────┐
    │  Sellers   │ │   Orders   │ │  Reviews    │ │   Wishlist   │
    ├────────────┤ ├────────────┤ ├─────────────┤ ├──────────────┤
    │ id (PK)    │ │ id (PK)    │ │ id (PK)     │ │ id (PK)      │
    │ user_id(FK)│ │ buyer_id   │ │ user_id     │ │ user_id (FK) │
    │ store_name │ │ seller_id  │ │ product_id  │ │ product_id   │
    │ earnings   │ │ total      │ │ rating      │ │ added_at     │
    │ created_at │ │ status     │ │ comment     │ │              │
    └────────────┘ │ created_at │ │ created_at  │ └──────────────┘
                   └────────────┘ └─────────────┘
                        │
                        ▼
                   ┌────────────────┐
                   │  Order_Items   │
                   ├────────────────┤
                   │ id (PK)        │
                   │ order_id (FK)  │
                   │ product_id (FK)│
                   │ quantity       │
                   │ price          │
                   └────────────────┘
                        │
                        ▼
                   ┌──────────────┐
                   │  Products    │
                   ├──────────────┤
                   │ id (PK)      │
                   │ seller_id(FK)│
                   │ category_id  │
                   │ name         │
                   │ description  │
                   │ price        │
                   │ stock        │
                   │ image_url    │
                   │ secondary_image_url │
                   │ created_at   │
                   └──────────────┘
                        │
                        ▼
                   ┌──────────────┐
                   │ Categories   │
                   ├──────────────┤
                   │ id (PK)      │
                   │ name         │
                   │ description  │
                   └──────────────┘

                   ┌──────────────┐
                   │  Payments    │
                   ├──────────────┤
                   │ id (PK)      │
                   │ order_id(FK) │
                   │ method       │
                   │ amount       │
                   │ status       │
                   │ created_at   │
                   └──────────────┘
```

## Tables

### 1. **users**
Core user table for all account types.

```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  phone VARCHAR(20),
  role ENUM('buyer', 'seller', 'admin') DEFAULT 'buyer',
  is_active BOOLEAN DEFAULT TRUE,
  email_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_username (username),
  INDEX idx_role (role)
);
```

---

### 2. **sellers**
Extended data for seller accounts.

```sql
CREATE TABLE sellers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT UNIQUE NOT NULL,
  store_name VARCHAR(255) NOT NULL,
  store_description TEXT,
  store_image_url VARCHAR(500),
  earnings DECIMAL(12, 2) DEFAULT 0,
  total_products INT DEFAULT 0,
  total_orders_received INT DEFAULT 0,
  rating DECIMAL(3, 2) DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_verified (is_verified),
  INDEX idx_rating (rating)
);
```

---

### 3. **categories**
Product categories.

```sql
CREATE TABLE categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  parent_category_id INT,
  icon VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_category_id) REFERENCES categories(id) ON DELETE SET NULL,
  INDEX idx_name (name)
);
```

---

### 4. **products**
Product listings.

```sql
CREATE TABLE products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  seller_id INT NOT NULL,
  category_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  original_price DECIMAL(10, 2),
  brand VARCHAR(100),
  stock INT DEFAULT 0,
  inventory_status ENUM('In stock', 'Low stock', 'Out of stock', 'Pre-order') DEFAULT 'In stock',
  image_url VARCHAR(500),
  secondary_image_url VARCHAR(500),
  rating DECIMAL(3, 2) DEFAULT 0,
  total_reviews INT DEFAULT 0,
  total_sold INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (seller_id) REFERENCES sellers(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  INDEX idx_seller (seller_id),
  INDEX idx_category (category_id),
  INDEX idx_active (is_active),
  INDEX idx_name (name),
  FULLTEXT INDEX ft_search (name, description)
);
```

---

### 5. **orders**
Customer orders.

```sql
CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  buyer_id INT NOT NULL,
  seller_id INT NOT NULL,
  total DECIMAL(12, 2) NOT NULL,
  subtotal DECIMAL(12, 2) NOT NULL,
  tax DECIMAL(12, 2) DEFAULT 0,
  shipping_cost DECIMAL(12, 2) DEFAULT 0,
  status ENUM('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Refunded') DEFAULT 'Pending',
  shipping_address TEXT,
  tracking_number VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  shipped_at TIMESTAMP,
  delivered_at TIMESTAMP,
  FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (seller_id) REFERENCES sellers(id) ON DELETE RESTRICT,
  INDEX idx_buyer (buyer_id),
  INDEX idx_seller (seller_id),
  INDEX idx_status (status),
  INDEX idx_created (created_at)
);
```

---

### 6. **order_items**
Individual items in an order.

```sql
CREATE TABLE order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(12, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  INDEX idx_order (order_id),
  INDEX idx_product (product_id)
);
```

---

### 7. **payments**
Payment records for orders.

```sql
CREATE TABLE payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL UNIQUE,
  user_id INT NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  payment_method ENUM('credit_card', 'debit_card', 'paypal', 'mobile_money', 'bank_transfer') NOT NULL,
  status ENUM('Pending', 'Completed', 'Failed', 'Refunded') DEFAULT 'Pending',
  transaction_id VARCHAR(255) UNIQUE,
  reference_number VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_status (status),
  INDEX idx_transaction (transaction_id)
);
```

---

### 8. **reviews**
Product reviews and ratings.

```sql
CREATE TABLE reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id INT NOT NULL,
  order_id INT NOT NULL,
  user_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title VARCHAR(255),
  comment TEXT,
  helpful_count INT DEFAULT 0,
  unhelpful_count INT DEFAULT 0,
  is_verified_purchase BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_product (product_id),
  INDEX idx_user (user_id),
  INDEX idx_rating (rating),
  UNIQUE KEY unique_review (product_id, user_id, order_id)
);
```

---

### 9. **wishlist**
Saved products for later purchase.

```sql
CREATE TABLE wishlist (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_wishlist (user_id, product_id),
  INDEX idx_user (user_id),
  INDEX idx_product (product_id)
);
```

---

### 10. **cart**
Shopping cart items (temporary).

```sql
CREATE TABLE cart (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_cart (user_id, product_id),
  INDEX idx_user (user_id)
);
```

---

### 11. **notifications**
User notifications and alerts.

```sql
CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type ENUM('order', 'product', 'promotion', 'system', 'message') NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  related_id INT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_unread (is_read)
);
```

---

### 12. **audit_log**
Track important user actions.

```sql
CREATE TABLE audit_log (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  action VARCHAR(100) NOT NULL,
  table_name VARCHAR(100),
  record_id INT,
  old_value JSON,
  new_value JSON,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_user (user_id),
  INDEX idx_action (action),
  INDEX idx_created (created_at)
);
```

---

## Key Relationships

| From | To | Type | Cardinality |
|------|-----|------|-------------|
| users | sellers | One-to-One | 1:1 |
| sellers | products | One-to-Many | 1:N |
| categories | products | One-to-Many | 1:N |
| users | orders | One-to-Many | 1:N (as buyer) |
| sellers | orders | One-to-Many | 1:N (as seller) |
| orders | order_items | One-to-Many | 1:N |
| products | order_items | One-to-Many | 1:N |
| orders | payments | One-to-One | 1:1 |
| users | reviews | One-to-Many | 1:N |
| products | reviews | One-to-Many | 1:N |
| users | wishlist | One-to-Many | 1:N |
| users | cart | One-to-Many | 1:N |

---

## Indexes for Performance

- **users**: email, username, role
- **products**: seller_id, category_id, active status, full-text search
- **orders**: buyer_id, seller_id, status, created_at
- **order_items**: order_id, product_id
- **reviews**: product_id, user_id, rating
- **wishlist**: user_id, product_id
- **notifications**: user_id, is_read

---

## Data Integrity Constraints

1. **NOT NULL constraints** on required fields
2. **UNIQUE constraints** on email, username
3. **FOREIGN KEY constraints** with CASCADE/RESTRICT options
4. **CHECK constraints** on rating (1-5)
5. **ENUM constraints** for status fields

---

## Scalability Considerations

1. **Denormalization**: Store product rating, total reviews in products table for faster queries
2. **Archival**: Archive old orders/reviews after 2+ years
3. **Partitioning**: Partition orders and order_items by date ranges
4. **Caching**: Cache frequently accessed products, categories
5. **Read Replicas**: For high-traffic queries on analytics data

---

## Sample Data Queries

### Get All Products by Seller
```sql
SELECT p.* FROM products p
WHERE p.seller_id = ? AND p.is_active = TRUE
ORDER BY p.created_at DESC;
```

### Get Order with Items
```sql
SELECT o.*, oi.*, p.name as product_name
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
JOIN products p ON oi.product_id = p.id
WHERE o.id = ?;
```

### Get Product Reviews
```sql
SELECT r.*, u.name, u.username
FROM reviews r
JOIN users u ON r.user_id = u.id
WHERE r.product_id = ?
ORDER BY r.created_at DESC;
```

### Seller Dashboard Analytics
```sql
SELECT 
  COUNT(DISTINCT o.id) as total_orders,
  SUM(oi.quantity) as total_items_sold,
  SUM(o.total) as total_revenue,
  AVG(r.rating) as avg_rating
FROM sellers s
JOIN products p ON s.id = p.seller_id
LEFT JOIN order_items oi ON p.id = oi.product_id
LEFT JOIN orders o ON oi.order_id = o.id
LEFT JOIN reviews r ON p.id = r.product_id
WHERE s.id = ?;
```
