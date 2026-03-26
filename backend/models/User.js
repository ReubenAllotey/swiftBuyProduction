// User Model
export class User {
  constructor(id, name, email, role = 'customer') {
    this.id = id;
    this.name = name;
    this.email = email;
    this.role = role;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  static validate(data) {
    if (!data.name || !data.email) {
      throw new Error('Missing required fields: name, email');
    }
    if (!this.isValidEmail(data.email)) {
      throw new Error('Invalid email format');
    }
    return true;
  }

  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  update(data) {
    if (data.name) this.name = data.name;
    if (data.email) {
      if (!User.isValidEmail(data.email)) {
        throw new Error('Invalid email format');
      }
      this.email = data.email;
    }
    if (data.role) this.role = data.role;
    this.updatedAt = new Date();
  }
}
