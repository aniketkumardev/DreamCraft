import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { executeQuery, getNextPrefixedId } from '../db/oracle.js';
import { mockEvents, mockTickets } from '../db/mockData.js';
import { authenticateToken } from './auth.js';

const router = Router();

// Get all events
router.get('/events', async (req, res) => {
  try {
    let result;
    try {
      // Try Oracle database first
      result = await executeQuery(`
        SELECT event_id, title, description, event_date, event_time, venue, location, 
               category, image_url, ticket_price, total_tickets, available_tickets, is_active
        FROM events 
        WHERE is_active = 'Y' 
        ORDER BY event_date ASC
      `);
    } catch (oracleError) {
      console.log('Oracle database unavailable, using mock data');
      // Fallback to mock data
      result = { rows: mockEvents };
    }
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get event by ID
router.get('/events/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    let result;
    try {
      // Try Oracle database first
      result = await executeQuery(`
        SELECT event_id, title, description, event_date, event_time, venue, location, 
               category, image_url, ticket_price, total_tickets, available_tickets, is_active
        FROM events 
        WHERE event_id = ? AND is_active = 'Y'
      `, [id]);
    } catch (oracleError) {
      console.log('Oracle database unavailable, using mock data');
      // Fallback to mock data
      result = { rows: mockEvents.filter(event => event.event_id === id) };
    }
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// Get tickets for an event
router.get('/events/:id/tickets', async (req, res) => {
  const { id } = req.params;
  
  try {
    let result;
    try {
      // Try Oracle database first
      result = await executeQuery(`
        SELECT ticket_id, event_id, ticket_type, price, quantity_available, 
               quantity_sold, description
        FROM event_tickets 
        WHERE event_id = ? AND quantity_available > 0
        ORDER BY price ASC
      `, [id]);
    } catch (oracleError) {
      console.log('Oracle database unavailable, using mock data');
      // Fallback to mock data
      result = { rows: mockTickets.filter(ticket => ticket.event_id === id) };
    }
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

router.post('/events', authenticateToken, async (req, res) => {
  try {
    const {
      title,
      description,
      event_date,
      event_time,
      venue,
      location,
      category,
      image_url,
      ticket_price,
      total_tickets,
      available_tickets
    } = req.body;

    if (!title || !event_date) {
      return res.status(400).json({ error: 'Title and event_date are required' });
    }

    const priceNum = Number(ticket_price);
    if (Number.isNaN(priceNum) || priceNum < 100 || priceNum > 1500) {
      return res.status(400).json({ error: 'ticket_price must be between 100 and 1500' });
    }



    const totalNum = Math.max(0, parseInt(total_tickets || 0, 10));
    const availNum = Math.max(0, parseInt(available_tickets ?? totalNum, 10));
    if (availNum > totalNum) {
      return res.status(400).json({ error: 'available_tickets cannot exceed total_tickets' });
    }

    // const eventId = await getNextPrefixedId('events', 'event_id', 'EVT_');
    const eventId = 'EVT_' + Date.now().toString(36).toUpperCase(); 


    await executeQuery(
      `INSERT INTO events (
        event_id, title, description, event_date, event_time, venue, location, category,
        image_url, ticket_price, total_tickets, available_tickets, is_active, created_by
      ) VALUES (
        ?, ?, ?, STR_TO_DATE(?, '%Y-%m-%d'), ?, ?, ?, ?, ?, ?, ?, ?, 'N', ?
      )`,
      [
        eventId,
        title,
        description || null,
        event_date,
        event_time || null,
        venue || null,
        location || null,
        category || null,
        image_url || null,
        priceNum,
        totalNum,
        availNum,
        req.user.userId
      ]
    );

    return res.status(201).json({ message: 'Event request submitted', event_id: eventId });
  } catch (error) {
    console.error('Event request creation error:', error);
    return res.status(500).json({ error: 'Failed to submit event request' });
  }
});

// Create order
router.post('/orders', async (req, res) => {
  const { items, customerInfo, totalAmount, paymentMethod } = req.body;
  
  try {
    const orderId = uuidv4();
    const userId = 'USER001'; // Default user for demo
    
    // Create order
    await executeQuery(`
      INSERT INTO orders (order_id, user_id, total_amount, status, payment_status, 
                         payment_method, customer_name, customer_email, customer_phone, 
                         billing_address, order_date, payment_date)
      VALUES (?, ?, ?, 'completed', 'paid', 
             ?, ?, ?, ?, 
             CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `, [
      orderId,
      userId,
      totalAmount,
      paymentMethod,
      `${customerInfo.firstName} ${customerInfo.lastName}`,
      customerInfo.email,
      customerInfo.phone,
      `${customerInfo.address}, ${customerInfo.city}`
    ]);

    // Create order items and update ticket availability
    for (const item of items) {
      const orderItemId = uuidv4();
      
      await executeQuery(`
        INSERT INTO order_items (order_item_id, order_id, event_id, ticket_id, 
                                quantity, unit_price, total_price, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `, [
        orderItemId,
        orderId,
        item.eventId,
        item.ticketId,
        item.quantity,
        item.price,
        item.price * item.quantity
      ]);

      // Update ticket availability
      await executeQuery(`
        UPDATE event_tickets 
        SET quantity_available = quantity_available - ?,
            quantity_sold = quantity_sold + ?
        WHERE ticket_id = ?
      `, [item.quantity, item.quantity, item.ticketId]);

      // Update event available tickets
      await executeQuery(`
        UPDATE events 
        SET available_tickets = available_tickets - ?
        WHERE event_id = ?
      `, [item.quantity, item.eventId]);
    }

    res.json({ orderId, success: true });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Get user's orders
router.get('/orders', async (req, res) => {
  try {
    const userId = 'USER001'; // Default user for demo
    
    const result = await executeQuery(`
      SELECT order_id, total_amount, status, payment_status, order_date
      FROM orders 
      WHERE user_id = ?
      ORDER BY order_date DESC
    `, [userId]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Get order details
router.get('/orders/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    // Get order details
    const orderResult = await executeQuery(`
      SELECT order_id, total_amount, status, payment_status, payment_method,
             customer_name, customer_email, customer_phone, order_date, payment_date
      FROM orders 
      WHERE order_id = ?
    `, [id]);
    
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Get order items
    const itemsResult = await executeQuery(`
      SELECT oi.quantity, oi.unit_price, oi.total_price,
             e.title as event_title, e.event_date, e.event_time, e.venue, e.location,
             et.ticket_type
      FROM order_items oi
      JOIN events e ON oi.event_id = e.event_id
      JOIN event_tickets et ON oi.ticket_id = et.ticket_id
      WHERE oi.order_id = ?
    `, [id]);

    res.json({
      order: orderResult.rows[0],
      items: itemsResult.rows
    });
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({ error: 'Failed to fetch order details' });
  }
});

export default router;

// Register for event
router.post('/events/register', authenticateToken, async (req, res) => {
  const { event_id, number_of_tickets, special_requests, payment_method, total_amount } = req.body;
  try {
    // Validate event exists and availability
    const eventResult = await executeQuery('SELECT available_tickets FROM events WHERE event_id = ?', [event_id]);
    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    const available = eventResult.rows[0].available_tickets || 0;
    if (available < number_of_tickets) {
      return res.status(400).json({ error: 'Insufficient tickets available' });
    }

    // Emulate trigger for registration_id
    const registration_id = await getNextPrefixedId('event_registrations', 'registration_id', 'REG_');
    await executeQuery(
      `INSERT INTO event_registrations (registration_id, event_id, user_id, ticket_type, quantity, total_amount, payment_status, payment_method, registration_status, notes) 
       VALUES (?, ?, ?, 'General', ?, ?, 'Pending', ?, 'Confirmed', ?)`,
      [registration_id, event_id, req.user.userId, number_of_tickets, total_amount || 0, payment_method || 'online', special_requests || '']
    );

    // Update event availability
    await executeQuery('UPDATE events SET available_tickets = available_tickets - ? WHERE event_id = ?', [number_of_tickets, event_id]);

    res.status(201).json({ message: 'Registration successful', registration_id });
  } catch (error) {
    console.error('Event registration error:', error);
    res.status(500).json({ error: 'Failed to register for event' });
  }
});
