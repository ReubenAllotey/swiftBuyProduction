// Database Models (JavaScript Representations)

export const DatabaseSchema = {
  users: {
    id: 'INT PK AI',
    email: 'VARCHAR(255) UNIQUE',
    password_hash: 'VARCHAR(255)',
    name: 'VARCHAR(255)',
    username: 'VARCHAR(100) UNIQUE',
    phone: 'VARCHAR(20)',
    role: 'ENUM(buyer, seller, admin)',
    is_active: 'BOOLEAN',
    email_verified: 'BOOLEAN',
    created_at: 'TIMESTAMP',
    updated_at: 'TIMESTAMP',
    last_login: 'TIMESTAMP',
  },

  sellers: {
    id: 'INT PK AI',
    user_id: 'INT FK (users)',
    store_name: 'VARCHAR(255)',
    store_description: 'TEXT',
    store_image_url: 'VARCHAR(500)',
    earnings: 'DECIMAL(12,2)',
    total_products: 'INT',
    total_orders_received: 'INT',
    rating: 'DECIMAL(3,2)',
    is_verified: 'BOOLEAN',
    created_at: 'TIMESTAMP',
    updated_at: 'TIMESTAMP',
  },

  categories: {
    id: 'INT PK AI',
    name: 'VARCHAR(100) UNIQUE',
    description: 'TEXT',
    parent_category_id: 'INT FK (categories)',
    icon: 'VARCHAR(50)',
    created_at: 'TIMESTAMP',
  },

  products: {
    id: 'INT PK AI',
    seller_id: 'INT FK (sellers)',
    category_id: 'INT FK (categories)',
    name: 'VARCHAR(255)',
    description: 'TEXT',
    price: 'DECIMAL(10,2)',
    original_price: 'DECIMAL(10,2)',
    brand: 'VARCHAR(100)',
    stock: 'INT',
    inventory_status: 'ENUM(In stock, Low stock, Out of stock, Pre-order)',
    image_url: 'VARCHAR(500)',
    secondary_image_url: 'VARCHAR(500)',
    rating: 'DECIMAL(3,2)',
    total_reviews: 'INT',
    total_sold: 'INT',
    is_active: 'BOOLEAN',
    created_at: 'TIMESTAMP',
    updated_at: 'TIMESTAMP',
  },

  orders: {
    id: 'INT PK AI',
    order_number: 'VARCHAR(50) UNIQUE',
    buyer_id: 'INT FK (users)',
    seller_id: 'INT FK (sellers)',
    total: 'DECIMAL(12,2)',
    subtotal: 'DECIMAL(12,2)',
    tax: 'DECIMAL(12,2)',
    shipping_cost: 'DECIMAL(12,2)',
    status: 'ENUM(Pending, Processing, Shipped, Delivered, Cancelled, Refunded)',
    shipping_address: 'TEXT',
    tracking_number: 'VARCHAR(100)',
    notes: 'TEXT',
    created_at: 'TIMESTAMP',
    updated_at: 'TIMESTAMP',
    shipped_at: 'TIMESTAMP',
    delivered_at: 'TIMESTAMP',
  },

  order_items: {
    id: 'INT PK AI',
    order_id: 'INT FK (orders)',
    product_id: 'INT FK (products)',
    quantity: 'INT',
    price: 'DECIMAL(10,2)',
    subtotal: 'DECIMAL(12,2)',
    created_at: 'TIMESTAMP',
  },

  payments: {
    id: 'INT PK AI',
    order_id: 'INT FK (orders)',
    user_id: 'INT FK (users)',
    amount: 'DECIMAL(12,2)',
    payment_method: 'ENUM(credit_card, debit_card, paypal, mobile_money, bank_transfer)',
    status: 'ENUM(Pending, Completed, Failed, Refunded)',
    transaction_id: 'VARCHAR(255) UNIQUE',
    reference_number: 'VARCHAR(100)',
    created_at: 'TIMESTAMP',
    updated_at: 'TIMESTAMP',
  },

  reviews: {
    id: 'INT PK AI',
    product_id: 'INT FK (products)',
    order_id: 'INT FK (orders)',
    user_id: 'INT FK (users)',
    rating: 'INT (1-5)',
    title: 'VARCHAR(255)',
    comment: 'TEXT',
    helpful_count: 'INT',
    unhelpful_count: 'INT',
    is_verified_purchase: 'BOOLEAN',
    created_at: 'TIMESTAMP',
    updated_at: 'TIMESTAMP',
  },

  wishlist: {
    id: 'INT PK AI',
    user_id: 'INT FK (users)',
    product_id: 'INT FK (products)',
    added_at: 'TIMESTAMP',
  },

  cart: {
    id: 'INT PK AI',
    user_id: 'INT FK (users)',
    product_id: 'INT FK (products)',
    quantity: 'INT',
    added_at: 'TIMESTAMP',
    updated_at: 'TIMESTAMP',
  },

  notifications: {
    id: 'INT PK AI',
    user_id: 'INT FK (users)',
    type: 'ENUM(order, product, promotion, system, message)',
    title: 'VARCHAR(255)',
    message: 'TEXT',
    related_id: 'INT',
    is_read: 'BOOLEAN',
    created_at: 'TIMESTAMP',
  },

  audit_log: {
    id: 'INT PK AI',
    user_id: 'INT FK (users)',
    action: 'VARCHAR(100)',
    table_name: 'VARCHAR(100)',
    record_id: 'INT',
    old_value: 'JSON',
    new_value: 'JSON',
    ip_address: 'VARCHAR(45)',
    created_at: 'TIMESTAMP',
  },
};

// JavaScript Classes for Models

export class User {
  constructor(id, email, name, username, phone, role) {
    this.id = id;
    this.email = email;
    this.name = name;
    this.username = username;
    this.phone = phone;
    this.role = role; // 'buyer', 'seller', 'admin'
    this.is_active = true;
    this.email_verified = false;
    this.created_at = new Date();
  }
}

export class Seller {
  constructor(userId, storeName) {
    this.user_id = userId;
    this.store_name = storeName;
    this.store_description = '';
    this.earnings = 0;
    this.total_products = 0;
    this.total_orders_received = 0;
    this.rating = 0;
    this.is_verified = false;
  }
}

export class Product {
  constructor(sellerId, categoryId, name, price, brand, stock) {
    this.seller_id = sellerId;
    this.category_id = categoryId;
    this.name = name;
    this.price = price;
    this.brand = brand;
    this.stock = stock;
    this.inventory_status = 'In stock';
    this.rating = 0;
    this.total_reviews = 0;
    this.total_sold = 0;
    this.is_active = true;
  }
}

export class Order {
  constructor(buyerId, sellerId, total) {
    this.buyer_id = buyerId;
    this.seller_id = sellerId;
    this.total = total;
    this.status = 'Pending';
    this.created_at = new Date();
  }
}

export class Review {
  constructor(productId, orderId, userId, rating) {
    this.product_id = productId;
    this.order_id = orderId;
    this.user_id = userId;
    this.rating = rating; // 1-5
    this.is_verified_purchase = false;
    this.created_at = new Date();
  }
}
