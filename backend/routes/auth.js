import express from 'express';
import { supabaseRestRequest, ensureSupabaseConfigured } from '../config/supabase.js';

const router = express.Router();

// Sample users for authentication (kept for fallback/demo)
const authUsers = [
  {
    id: 1,
    email: 'user@example.com',
    password: 'password123', // In production, use hashed passwords
    name: 'Test User',
  },
];

// POST login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Missing email or password' });
  }

  const user = authUsers.find((u) => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  // In production, generate a JWT token
  const token = `token_${user.id}_${Date.now()}`;

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    },
  });
});

// POST register
router.post('/register', async (req, res) => {
  const { name, email, password, passwordConfirm } = req.body;

  if (!name || !email || !password || !passwordConfirm) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  if (password !== passwordConfirm) {
    return res.status(400).json({ success: false, message: 'Passwords do not match' });
  }

  // Check if user already exists in in-memory array
  const userExists = authUsers.find((u) => u.email === email);
  if (userExists) {
    return res.status(400).json({ success: false, message: 'Email already registered' });
  }

  // Create user in local array for auth
  const newUser = {
    id: authUsers.length + 1,
    name,
    email,
    password, // In production, hash this password
  };
  authUsers.push(newUser);

  // Try to save to Supabase database
  try {
    const supabaseConfig = ensureSupabaseConfigured();
    if (supabaseConfig.ok) {
      await supabaseRestRequest('users', {
        method: 'POST',
        body: {
          name,
          email,
          role: 'buyer',
          username: email.split('@')[0].toLowerCase(),
        },
      });
    }
  } catch (error) {
    console.warn('Could not save user to database:', error.message);
    // Continue anyway - user was created in local array
  }

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: {
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
      },
    },
  });
});

// POST logout
router.post('/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

export default router;
