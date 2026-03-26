// Product Model
export class Product {
  constructor(id, name, price, category, description, stock) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.category = category;
    this.description = description;
    this.stock = stock;
    this.createdAt = new Date();
  }

  static validate(data) {
    if (!data.name || !data.price || !data.category) {
      throw new Error('Missing required fields: name, price, category');
    }
    if (typeof data.price !== 'number' || data.price < 0) {
      throw new Error('Price must be a positive number');
    }
    return true;
  }

  updateStock(quantity) {
    if (this.stock - quantity < 0) {
      throw new Error('Insufficient stock');
    }
    this.stock -= quantity;
  }
}
