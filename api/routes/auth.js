import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { executeQuery, getNextPrefixedId } from '../db/oracle.js';

const router = Router();

// Register new user
router.post('/register', async (req, res) => {
  const { username, email, password, firstName, lastName, phone, address, city } = req.body;
  
  try {
    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }

    // Check if user already exists
    const existingUser = await executeQuery(
      'SELECT user_id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'Username or email already exists' });
    }

    // // Hash password
    // const saltRounds = 10;
    // const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create new user (emulate trigger for users.user_id)
    const userId = 'USER_' + Date.now().toString(36).toUpperCase();
    await executeQuery(
      `INSERT INTO users (user_id,username, email, password_hash, first_name, last_name, phone, address, city, is_active, email_verified) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Y', 'Y')`,
      [userId, username, email, password, firstName, lastName, phone, address, city]
    );

    // Assign customer role by default
    const customerRole = await executeQuery(
      'SELECT role_id FROM user_roles WHERE role_name = ?',
      ['Customer']
    );

    if (customerRole.rows.length > 0) {
      const roleId = customerRole.rows[0].ROLE_ID;
      const mappingId = 'MAP_' + Date.now().toString(36).toUpperCase();
      await executeQuery(
        'INSERT INTO user_role_mappings (mapping_id, user_id, role_id) VALUES (?, ?, ?)',
        [mappingId, userId, roleId]
      );
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId, username, email },
      process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        userId,
        username,
        email,
        firstName,
        lastName,
        phone,
        address,
        city
      },
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

// Login user
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    // Validate input
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    // Find user
    const userResult = await executeQuery(
      'SELECT user_id, username, email, password_hash, first_name, last_name, phone, address, city, is_active FROM users WHERE username = ? OR email = ?',
      [username, username]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const user = userResult.rows[0];
    
    // Check if user is active
    if (user.is_active !== 'Y') {
      console.log(user.user_id);
      return res.status(401).json({ error: 'Account is deactivated' });
    }

    // Verify password
    // const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (password !== user.password_hash) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Get user roles
    const rolesResult = await executeQuery(
      `SELECT ur.role_name 
       FROM user_role_mappings urm 
       JOIN user_roles ur ON urm.role_id = ur.role_id 
       WHERE urm.user_id = ? AND urm.is_active = 'Y'`,
      [user.user_id]
    );

    const roles = rolesResult.rows.map(row => row.role_name);

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.user_id, 
        username: user.username, 
        email: user.email,
        roles 
      },
      process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
      { expiresIn: '7d' }
    );

    // Create session
    const sessionId = 'SESS_' + Date.now().toString(36).toUpperCase();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await executeQuery(
      `INSERT INTO user_sessions (session_id, user_id, token, ip_address, user_agent, expires_at) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [sessionId, user.user_id, token, req.ip, req.get('User-Agent'), expiresAt]
    );

    res.json({
      message: 'Login successful',
      user: {
        userId: user.user_id,
        username: user.username,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        address: user.address,
        city: user.city,
        roles
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to login' });
  }
});

// Logout user
router.post('/logout', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];

  try {
    if (token) {
      await executeQuery(
        "UPDATE user_sessions SET is_active = 'N' WHERE token = ?",
        [token]
      );
    }

    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Failed to logout' });
  }
});

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const userResult = await executeQuery(
      'SELECT user_id, username, email, first_name, last_name, phone, address, city, date_of_birth, gender, profile_image, is_active, email_verified, created_date FROM users WHERE user_id = ?',
      [req.user.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];

    // Get user roles
    const rolesResult = await executeQuery(
      `SELECT ur.role_name 
       FROM user_role_mappings urm 
       JOIN user_roles ur ON urm.role_id = ur.role_id 
       WHERE urm.user_id = ? AND urm.is_active = 'Y'`,
      [req.user.userId]
    );

    const roles = rolesResult.rows.map(row => row.role_name);

    res.json({
      user: {
        userId: user.user_id,
        username: user.username,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        address: user.address,
        city: user.city,
        dateOfBirth: user.date_of_birth,
        gender: user.gender,
        profileImage: user.profile_image,
        isActive: user.is_active,
        emailVerified: user.email_verified,
        createdDate: user.created_date,
        roles
      }
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  const { firstName, lastName, phone, address, city, dateOfBirth, gender } = req.body;

  try {
    await executeQuery(
      `UPDATE users SET first_name = :firstName, last_name = :lastName, phone = :phone, 
       address = :address, city = :city, date_of_birth = :dateOfBirth, gender = :gender 
       WHERE user_id = :userId`,
      [firstName, lastName, phone, address, city, dateOfBirth, gender, req.user.userId]
    );

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Middleware to authenticate JWT token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

export { authenticateToken };
export default router;
