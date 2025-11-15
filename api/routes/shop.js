import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { executeQuery, getNextPrefixedId } from '../db/oracle.js';
import { authenticateToken } from './auth.js';

const router = Router();

// Get all shop products
router.get('/shop/products', async (req, res) => {
  try {
    const result = await executeQuery(
      "SELECT product_id, product_name, description, category, price, stock_quantity, image_url, is_active FROM shop_products WHERE is_active = 'Y' ORDER BY product_name"
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching shop products:', error);
    res.status(500).json({ error: 'Failed to fetch shop products' });
  }
});

// Get shop product by ID
router.get('/shop/products/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await executeQuery(
      "SELECT product_id, product_name, description, category, price, stock_quantity, image_url, is_active FROM shop_products WHERE product_id = :id AND is_active = 'Y'",
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching shop product:', error);
    res.status(500).json({ error: 'Failed to fetch shop product' });
  }
});

// Create shop order with INR ceiling calculations
router.post('/shop/orders', authenticateToken, async (req, res) => {
  const { items, shippingAddress, shippingCity, shippingPhone, paymentMethod } = req.body;
  
  try {
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order items are required' });
    }

    let totalAmount = 0;
    const orderItems = [];

    // Validate items and calculate total with INR ceiling
    for (const item of items) {
      const productResult = await executeQuery(
        "SELECT product_id, price, stock_quantity FROM shop_products WHERE product_id = :productId AND is_active = 'Y'",
        [item.productId]
      );

      if (productResult.rows.length === 0) {
        return res.status(400).json({ error: `Product ${item.productId} not found` });
      }

      const product = productResult.rows[0];
      
      if (product.stock_quantity < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for product ${item.productId}` });
      }

      // Calculate with ceiling for INR
      const itemTotal = Math.ceil(product.price * item.quantity);
      totalAmount += itemTotal;

      orderItems.push({
        productId: product.product_id,
        quantity: item.quantity,
        unitPrice: product.price,
        totalPrice: itemTotal
      });
    }

    // Create order (emulate trigger for shop_orders.order_id)
    const orderId = await getNextPrefixedId('shop_orders', 'order_id', 'ORD_');
    await executeQuery(
      `INSERT INTO shop_orders (order_id, user_id, total_amount, shipping_address, shipping_city, shipping_phone, payment_method) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [orderId, req.user.userId, totalAmount, shippingAddress, shippingCity, shippingPhone, paymentMethod]
    );

    // Create order items and update stock
    for (const item of orderItems) {
      const itemId = 'ITEM_' + Date.now().toString(36).toUpperCase() + '_' + Math.random().toString(36).substr(2, 5);
      
      await executeQuery(
        'INSERT INTO shop_order_items (item_id, order_id, product_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?, ?)',
        [itemId, orderId, item.productId, item.quantity, item.unitPrice, item.totalPrice]
      );

      // Update product stock
      await executeQuery(
        'UPDATE shop_products SET stock_quantity = stock_quantity - ? WHERE product_id = ?',
        [item.quantity, item.productId]
      );
    }

    res.status(201).json({
      message: 'Order created successfully',
      orderId,
      totalAmount,
      orderStatus: 'Pending'
    });
  } catch (error) {
    console.error('Shop order creation error:', error);
    res.status(500).json({ error: 'Failed to create shop order' });
  }
});

// Get user shop orders
router.get('/shop/orders', authenticateToken, async (req, res) => {
  try {
    const result = await executeQuery(
      `SELECT order_id, order_date, total_amount, shipping_address, shipping_city, shipping_phone, 
              order_status, payment_status, payment_method, created_date 
       FROM shop_orders 
       WHERE user_id = ? 
       ORDER BY created_date DESC`,
      [req.user.userId]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching user shop orders:', error);
    res.status(500).json({ error: 'Failed to fetch shop orders' });
  }
});

router.post('/checkout', authenticateToken, async (req, res) => {
  try {
    const { shipping_address, shipping_city, payment_method, notes, product_items, ticket_items } = req.body;
    const userId = req.user.userId;
    const productIds = (product_items || []).map(p => p.product_id);
    const eventIds = (ticket_items || []).map(t => t.event_id);
    const quantities = [
      ...(product_items || []).map(p => parseInt(p.quantity, 10) || 0),
      ...(ticket_items || []).map(t => parseInt(t.quantity, 10) || 0)
    ];
    const totalAmountProducts = (product_items || []).reduce((sum, p) => sum + (Number(p.price) * Number(p.quantity)), 0);
    const totalAmountTickets = (ticket_items || []).reduce((sum, t) => sum + (Number(t.price) * Number(t.quantity)), 0);
    const totalAmount = totalAmountProducts + totalAmountTickets;
    const orderId = 'ORD_' + Date.now().toString(36).toUpperCase();
    const transactionId = 'TXN_' + Math.random().toString(36).slice(2).toUpperCase();
    let userPhone = null;
    let userName = null;
    let userEmail = null;
    try {
      const userRes = await executeQuery('SELECT first_name, last_name, email, phone FROM users WHERE user_id = ?', [userId]);
      if (userRes.rows.length) {
        const u = userRes.rows[0];
        userPhone = u.phone || null;
        userName = [u.first_name, u.last_name].filter(Boolean).join(' ') || null;
        userEmail = u.email || null;
      }
    } catch {}
    // try { await executeQuery("ALTER TABLE orders ADD COLUMN shipping_address VARCHAR(500)"); } catch {}
    // try { await executeQuery("ALTER TABLE orders ADD COLUMN shipping_city VARCHAR(200)"); } catch {}
    // try { await executeQuery("ALTER TABLE orders ADD COLUMN shipping_phone VARCHAR(20)"); } catch {}
    // try { await executeQuery("ALTER TABLE orders ADD COLUMN order_status VARCHAR(50) DEFAULT 'Delivered'"); } catch {}
    // try { await executeQuery("ALTER TABLE orders ADD COLUMN transaction_id VARCHAR(100)"); } catch {}
    // try { await executeQuery("ALTER TABLE orders ADD COLUMN notes TEXT"); } catch {}
    // try { await executeQuery("ALTER TABLE orders ADD COLUMN product_id TEXT"); } catch {}
    // try { await executeQuery("ALTER TABLE orders ADD COLUMN quantity TEXT"); } catch {}
    // try { await executeQuery("ALTER TABLE orders ADD COLUMN total_price DECIMAL(10,2)"); } catch {}
    // try { await executeQuery("ALTER TABLE orders ADD COLUMN event_id TEXT"); } catch {}
    await executeQuery(
      `INSERT INTO orders (
        order_id, user_id, total_amount, status, payment_status, payment_method,
        customer_name, customer_email, customer_phone, billing_address,
        order_date, payment_date, shipping_address, shipping_city, shipping_phone,
        order_status, transaction_id, notes, product_id, quantity, total_price, event_id
      ) VALUES (
        ?, ?, ?, 'completed', 'paid', ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
        ?, ?, ?, 'Delivered', ?, ?, ?, ?, ?, ?
      )`,
      [
        orderId,
        userId,
        totalAmount,
        payment_method || null,
        userName,
        userEmail,
        userPhone,
        shipping_address || null,
        shipping_address || null,
        shipping_city || null,
        userPhone,
        transactionId,
        notes || null,
        productIds.join('%') || null,
        quantities.join('%') || null,
        totalAmount,
        eventIds.join('%') || null
      ]
    );
    for (const p of (product_items || [])) {
      await executeQuery('UPDATE shop_products SET stock_quantity = GREATEST(0, stock_quantity - ?) WHERE product_id = ?', [p.quantity, p.product_id]);
    }
    for (const t of (ticket_items || [])) {
      await executeQuery('UPDATE event_tickets SET quantity_available = GREATEST(0, quantity_available - ?), quantity_sold = quantity_sold + ? WHERE ticket_id = ?', [t.quantity, t.quantity, t.ticket_id]);
      await executeQuery('UPDATE events SET available_tickets = GREATEST(0, available_tickets - ?) WHERE event_id = ?', [t.quantity, t.event_id]);
    }
    return res.status(201).json({ message: 'Order placed', order_id: orderId, transaction_id: transactionId });
  } catch (error) {
    console.error('Checkout error:', error);
    return res.status(500).json({ error: 'Failed to checkout' });
  }
});

// Get shop order details
router.get('/shop/orders/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  
  try {
    // Get order details
    const orderResult = await executeQuery(
      `SELECT order_id, order_date, total_amount, shipping_address, shipping_city, shipping_phone, 
              order_status, payment_status, payment_method, created_date 
       FROM shop_orders 
       WHERE order_id = ? AND user_id = ?`,
      [id, req.user.userId]
    );
    
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Get order items
    const itemsResult = await executeQuery(
      `SELECT oi.item_id, oi.quantity, oi.unit_price, oi.total_price, 
              p.product_name, p.description, p.image_url 
       FROM shop_order_items oi 
       JOIN shop_products p ON oi.product_id = p.product_id 
       WHERE oi.order_id = ?`,
      [id]
    );

    res.json({
      order: orderResult.rows[0],
      items: itemsResult.rows
    });
  } catch (error) {
    console.error('Error fetching shop order details:', error);
    res.status(500).json({ error: 'Failed to fetch shop order details' });
  }
});

// Contact form submission
router.post('/contact', async (req, res) => {
  const { name, email, phone, subject, message, messageType, priority } = req.body;
  
  try {
    // Validate input
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'Name, email, subject, and message are required' });
    }

    // Emulate trigger for contact_messages.message_id
    const messageId = await getNextPrefixedId('contact_messages', 'message_id', 'MSG_');
    
    await executeQuery(
      `INSERT INTO contact_messages (message_id, name, email, phone, subject, message, message_type, priority, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'New')`,
      [messageId, name, email, phone, subject, message, messageType || 'General', priority || 'Normal']
    );

    res.status(201).json({
      message: 'Contact message submitted successfully',
      messageId,
      status: 'New'
    });
  } catch (error) {
    console.error('Contact message submission error:', error);
    res.status(500).json({ error: 'Failed to submit contact message' });
  }
});

// Get contact messages (admin only)
router.get('/contact/messages', authenticateToken, async (req, res) => {
  try {
    // Check if user has admin role
    const userRoles = req.user.roles || [];
    if (!userRoles.includes('Admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { status, messageType, priority } = req.query;
    
    let query = 'SELECT message_id, name, email, phone, subject, message, message_type, priority, status, assigned_to, response, response_date, created_date FROM contact_messages WHERE 1=1';
    let params = [];

    if (status) {
      query += ' AND status = :status';
      params.push(status);
    }
    if (messageType) {
      query += ' AND message_type = :messageType';
      params.push(messageType);
    }
    if (priority) {
      query += ' AND priority = :priority';
      params.push(priority);
    }

    query += ' ORDER BY created_date DESC';

    const result = await executeQuery(query, params);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching contact messages:', error);
    res.status(500).json({ error: 'Failed to fetch contact messages' });
  }
});

// Update contact message (admin only)
router.put('/contact/messages/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { status, assignedTo, response } = req.body;
  
  try {
    // Check if user has admin role
    const userRoles = req.user.roles || [];
    if (!userRoles.includes('Admin') && !userRoles.includes('Support')) {
      return res.status(403).json({ error: 'Admin or Support access required' });
    }

    let query = 'UPDATE contact_messages SET ';
    let params = [];
    let updates = [];

    if (status) {
      updates.push('status = :status');
      params.push(status);
    }
    if (assignedTo) {
      updates.push('assigned_to = :assignedTo');
      params.push(assignedTo);
    }
    if (response) {
      updates.push('response = :response, response_date = SYSDATE');
      params.push(response);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    query += updates.join(', ') + ' WHERE message_id = :id';
    params.push(id);

    await executeQuery(query, params);

    res.json({ message: 'Contact message updated successfully' });
  } catch (error) {
    console.error('Contact message update error:', error);
    res.status(500).json({ error: 'Failed to update contact message' });
  }
});

export default router;
