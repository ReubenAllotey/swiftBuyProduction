// Order Model
export class Order {
  constructor(id, userId, items, total) {
    this.id = id;
    this.userId = userId;
    this.items = items;
    this.total = total;
    this.status = 'Pending';
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  static validate(data) {
    if (!data.userId || !data.items || !data.total) {
      throw new Error('Missing required fields: userId, items, total');
    }
    if (!Array.isArray(data.items) || data.items.length === 0) {
      throw new Error('Items must be a non-empty array');
    }
    if (typeof data.total !== 'number' || data.total < 0) {
      throw new Error('Total must be a positive number');
    }
    return true;
  }

  updateStatus(status) {
    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status: ${status}`);
    }
    this.status = status;
    this.updatedAt = new Date();
  }
}
