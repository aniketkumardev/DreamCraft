import { Router } from 'express';
import { executeQuery } from '../db/oracle.js';
import jwt from 'jsonwebtoken';

const router = Router();

// Soft auth: if token present and valid, attach user; otherwise default to non-admin user
router.use(async (req, res, next) => {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token) {
    try {
      const user = jwt.verify(token, process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production');
      req.user = user;
      return next();
    } catch (e) {
      // fall through to default user
    }
  }
  try {
    const result = await executeQuery("SELECT user_id FROM users WHERE email = 'organizer@gmail.com' LIMIT 1");
    const userId = result.rows.length ? result.rows[0].user_id : null;
    req.user = { userId, roles: ['User'] };
  } catch (e) {
    req.user = { userId: null, roles: ['User'] };
  }
  next();
});

// User Dashboard - Get user statistics
router.get('/dashboard/user', async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get user event registrations count
    const registrationsResult = await executeQuery(
      'SELECT COUNT(*) AS COUNT FROM event_registrations WHERE user_id = ?',
      [userId]
    );

    // Get user shop orders count
    const ordersResult = await executeQuery(
      'SELECT COUNT(*) AS COUNT FROM shop_orders WHERE user_id = ?',
      [userId]
    );

    // Get total spent on events
    const eventSpendingResult = await executeQuery(
      "SELECT SUM(total_amount) AS TOTAL FROM event_registrations WHERE user_id = ? AND payment_status = 'Paid'",
      [userId]
    );

    // Get total spent on shop
    const shopSpendingResult = await executeQuery(
      "SELECT SUM(total_amount) AS TOTAL FROM shop_orders WHERE user_id = ? AND payment_status = 'Paid'",
      [userId]
    );

    // Get recent event registrations
    const recentRegistrations = await executeQuery(
      `SELECT er.registration_id, er.event_id, er.ticket_type, er.quantity, er.total_amount, 
              er.registration_date, er.payment_status, er.registration_status,
              e.title as event_title, e.event_date, e.venue, e.location 
       FROM event_registrations er 
       JOIN events e ON er.event_id = e.event_id 
       WHERE er.user_id = ? 
       ORDER BY er.registration_date DESC 
       LIMIT 5`,
      [userId]
    );

    // Get recent shop orders
    const recentOrders = await executeQuery(
      `SELECT order_id, total_amount, order_status, payment_status, created_date 
       FROM shop_orders 
       WHERE user_id = ? 
       ORDER BY created_date DESC 
       LIMIT 5`,
      [userId]
    );

    // Get upcoming events user is registered for
    const upcomingEvents = await executeQuery(
      `SELECT e.event_id, e.title, e.event_date, e.event_time, e.venue, e.location, e.category 
       FROM event_registrations er 
       JOIN events e ON er.event_id = e.event_id 
       WHERE er.user_id = ? AND e.event_date >= CURDATE() AND er.registration_status = 'Confirmed'
       ORDER BY e.event_date ASC 
       LIMIT 5`,
      [userId]
    );

    res.json({
      stats: {
        totalRegistrations: registrationsResult.rows[0].COUNT,
        totalOrders: ordersResult.rows[0].COUNT,
        totalEventSpending: Math.ceil(eventSpendingResult.rows[0].TOTAL) || 0,
        totalShopSpending: Math.ceil(shopSpendingResult.rows[0].TOTAL) || 0
      },
      recentRegistrations: recentRegistrations.rows,
      recentOrders: recentOrders.rows,
      upcomingEvents: upcomingEvents.rows
    });
  } catch (error) {
    console.error('User dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch user dashboard data' });
  }
});

// User Dashboard - Get user events
router.get('/dashboard/user/events', async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await executeQuery(
      `SELECT er.registration_id, er.event_id, er.ticket_type, er.quantity, er.total_amount, 
              er.registration_date, er.payment_status, er.registration_status,
              e.title as event_title, e.event_date, e.event_time, e.venue, e.location, e.category, e.image_url 
       FROM event_registrations er 
       JOIN events e ON er.event_id = e.event_id 
       WHERE er.user_id = ? 
       ORDER BY er.registration_date DESC`,
      [userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('User events fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch user events' });
  }
});

// User Dashboard - Get user shop orders
router.get('/dashboard/user/orders', async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await executeQuery(
      `SELECT order_id, user_id, total_amount, status, payment_status, payment_method,
              customer_name, customer_email, customer_phone, billing_address,
              order_date, payment_date, shipping_address, shipping_city, shipping_phone,
              order_status, transaction_id, notes, product_id, quantity, total_price, event_id
       FROM orders 
       WHERE user_id = ? 
       ORDER BY order_date DESC`,
      [userId]
    );

    const rows = (result.rows || []).map(r => {
      const productTokens = (r.product_id || '').split('%').filter(Boolean);
      const eventTokens = (r.event_id || '').split('%').filter(Boolean);
      const item_count = productTokens.length + eventTokens.length;
      const status_alias = r.order_status || r.status || 'completed';
      return { ...r, items_count: item_count, status: status_alias };
    });

    res.json(rows);
  } catch (error) {
    console.error('User orders fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch user orders' });
  }
});

// Admin Dashboard - Get system statistics
router.get('/dashboard/admin', async (req, res) => {
  try {
    // Check if user has admin role
    const userRoles = req.user.roles || [];
    if (!userRoles.includes('Admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Get total users count
    const usersResult = await executeQuery("SELECT COUNT(*) AS COUNT FROM users WHERE is_active = 'Y'");

    // Get total events count
    const eventsResult = await executeQuery("SELECT COUNT(*) AS COUNT FROM events WHERE is_active = 'Y'");

    // Get total registrations count
    const registrationsResult = await executeQuery('SELECT COUNT(*) AS COUNT FROM event_registrations');

    // Get total orders count (unified orders table)
    const ordersResult = await executeQuery('SELECT COUNT(*) AS COUNT FROM orders');

    // Get total revenue from events (legacy registrations) fallback to 0 if none
    const eventRevenueResult = await executeQuery(
      "SELECT COALESCE(SUM(total_amount), 0) AS TOTAL FROM event_registrations WHERE payment_status IN ('Paid','paid')"
    );

    // Get total revenue from unified orders (paid)
    const totalRevenueResult = await executeQuery(
      "SELECT COALESCE(SUM(total_amount), 0) AS TOTAL FROM orders WHERE payment_status IN ('Paid','paid')"
    );

    // Get recent users
    const recentUsers = await executeQuery(
      `SELECT user_id, username, email, first_name, last_name, created_date 
       FROM users 
       WHERE is_active = 'Y' 
       ORDER BY created_date DESC 
       LIMIT 5`
    );

    // Get recent events
    const recentEvents = await executeQuery(
      `SELECT event_id, title, event_date, venue, location, category, created_date 
       FROM events 
       WHERE is_active = 'Y' 
       ORDER BY created_date DESC 
       LIMIT 5`
    );

    // Get pending registrations
    const pendingRegistrations = await executeQuery(
      `SELECT er.registration_id, er.event_id, er.user_id, er.registration_date, er.payment_status,
              e.title as event_title, u.username, u.first_name, u.last_name 
       FROM event_registrations er 
       JOIN events e ON er.event_id = e.event_id 
       JOIN users u ON er.user_id = u.user_id 
       WHERE er.payment_status = 'Pending' 
       ORDER BY er.registration_date DESC 
       LIMIT 5`
    );

    // Get pending contact messages
    const pendingMessages = await executeQuery(
      `SELECT message_id, name, email, subject, message_type, priority, created_date 
       FROM contact_messages 
       WHERE status = 'New' 
       ORDER BY created_date DESC 
       LIMIT 5`
    );
    // console.log(eventRevenueResult);
    res.json({
      stats: {
        totalUsers: usersResult.rows[0].COUNT,
        totalEvents: eventsResult.rows[0].COUNT,
        totalRegistrations: registrationsResult.rows[0].COUNT,
        totalOrders: ordersResult.rows[0].COUNT,
        totalEventRevenue: Math.ceil(eventRevenueResult.rows[0].TOTAL) || 0,
        totalShopRevenue: Math.ceil(totalRevenueResult.rows[0].TOTAL) || 0
      },
      recentUsers: recentUsers.rows,
      recentEvents: recentEvents.rows,
      pendingRegistrations: pendingRegistrations.rows,
      pendingMessages: pendingMessages.rows
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch admin dashboard data' });
  }
});

// Admin - users list (already implemented below)
// Admin - events list
router.get('/dashboard/admin/events', async (req, res) => {
  const userRoles = req.user.roles || [];
  if (!userRoles.includes('Admin')) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  try {
    const result = await executeQuery(
      `SELECT event_id, title, event_date, event_time, venue, location, category, is_active, created_date 
       FROM events ORDER BY created_date DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Admin events fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Admin - orders list
router.get('/dashboard/admin/orders', async (req, res) => {
  const userRoles = req.user.roles || [];
  if (!userRoles.includes('Admin')) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  try {
    const result = await executeQuery(
      `SELECT order_id, user_id, total_amount, status, payment_status, payment_method,
              customer_name, customer_email, customer_phone, order_date, order_status,
              product_id, event_id
       FROM orders ORDER BY order_date DESC`
    );
    const rows = (result.rows || []).map(r => {
      const productTokens = (r.product_id || '').split('%').filter(Boolean);
      const eventTokens = (r.event_id || '').split('%').filter(Boolean);
      const items_count = productTokens.length + eventTokens.length;
      const status_alias = r.order_status || r.status || 'completed';
      return { ...r, items_count, status: status_alias };
    });
    res.json(rows);
  } catch (error) {
    console.error('Admin orders fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Admin - contacts list
router.get('/dashboard/admin/contacts', async (req, res) => {
  const userRoles = req.user.roles || [];
  if (!userRoles.includes('Admin')) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  try {
    const result = await executeQuery(
      `SELECT message_id, name, email, subject, message_type, priority, status, created_date 
       FROM contact_messages ORDER BY created_date DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Admin contacts fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
});

// Admin Dashboard - Get all users
router.get('/dashboard/admin/users', async (req, res) => {
  try {
    // Check if user has admin role
    const userRoles = req.user.roles || [];
    if (!userRoles.includes('Admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // const { page = 1, limit = 10, search = '', role = '' } = req.query;
    // const offset = (page - 1) * limit;
    
    const { search = '', role = '' } = req.query;
    // Normalize and validate pagination inputs
    const pageNum = Math.max(1, parseInt(req.query.page || '1', 10));
    const limitNum = Math.max(1, parseInt(req.query.limit || '10', 10));
    const offset = (pageNum - 1) * limitNum;


    let query = `
      SELECT u.user_id, u.username, u.email, u.first_name, u.last_name, u.phone, u.city, 
             u.is_active, u.email_verified, u.created_date,
             GROUP_CONCAT(ur.role_name ORDER BY ur.role_name SEPARATOR ', ') AS roles
      FROM users u
      LEFT JOIN user_role_mappings urm ON u.user_id = urm.user_id AND urm.is_active = 'Y'
      LEFT JOIN user_roles ur ON urm.role_id = ur.role_id AND ur.is_active = 'Y'
      WHERE 1=1
    `;
    
    let params = [];

    if (search) {
      query += ' AND (LOWER(u.username) LIKE LOWER(?) OR LOWER(u.email) LIKE LOWER(?) OR LOWER(u.first_name) LIKE LOWER(?) OR LOWER(u.last_name) LIKE LOWER(?))';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (role) {
      query += ' AND ur.role_name = ?';
      params.push(role);
    }

    query += ' GROUP BY u.user_id, u.username, u.email, u.first_name, u.last_name, u.phone, u.city, u.is_active, u.email_verified, u.created_date';
    query += ' ORDER BY u.created_date DESC';
    query += ' LIMIT ? OFFSET ?';

    params.push(limitNum, offset);

    const result = await executeQuery(query, params);

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(DISTINCT u.user_id) AS total
      FROM users u
      LEFT JOIN user_role_mappings urm ON u.user_id = urm.user_id AND urm.is_active = 'Y'
      LEFT JOIN user_roles ur ON urm.role_id = ur.role_id AND ur.is_active = 'Y'
      WHERE 1=1
    `;
    
    let countParams = [];

    if (search) {
      countQuery += ' AND (LOWER(u.username) LIKE LOWER(?) OR LOWER(u.email) LIKE LOWER(?) OR LOWER(u.first_name) LIKE LOWER(?) OR LOWER(u.last_name) LIKE LOWER(?))';
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (role) {
      countQuery += ' AND ur.role_name = ?';
      countParams.push(role);
    }

    // const countResult = await executeQuery(countQuery, countParams);
    // const total = countResult.rows[0].TOTAL;

    const countResult = await executeQuery(countQuery, countParams);
    // adapt depending on executeQuery return shape:
    const total = Array.isArray(countResult.rows)
    ? (countResult.rows[0] ? countResult.rows[0].total || 0 : 0)
    : (countResult[0] ? countResult[0].total || 0 : 0);


    res.json({
      users: result.rows,
      pagination: {
        page: parseInt(pageNum),
        limit: parseInt(limitNum),
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Admin users fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Admin Dashboard - Update user status
router.put('/dashboard/admin/users/:id/status', async (req, res) => {
  try {
    // Check if user has admin role
    const userRoles = req.user.roles || [];
    if (!userRoles.includes('Admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;
    const { isActive } = req.body;

    await executeQuery(
      'UPDATE users SET is_active = ? WHERE user_id = ?',
      [isActive, id]
    );

    res.json({ message: 'User status updated successfully' });
  } catch (error) {
    console.error('User status update error:', error);
    res.status(500).json({ error: 'Failed to update user status' });
  }
});

export default router;
