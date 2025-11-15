import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { executeQuery, getNextPrefixedId } from '../db/oracle.js';
import { authenticateToken } from './auth.js';

const router = Router();

// Require authentication; organizer profile is created by any logged-in user
router.use(authenticateToken);

// Get organizer profile
router.get('/organizer/profile', async (req, res) => {
  try {
    const organizerResult = await executeQuery(
      `SELECT organizer_id, user_id, company_name, company_description, website, contact_email, 
              contact_phone, business_license, is_verified, verification_date, created_date, updated_date 
       FROM event_organizers WHERE user_id = ?`,
      [req.user.userId]
    );

    if (organizerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Organizer profile not found' });
    }

    res.json(organizerResult.rows[0]);
  } catch (error) {
    console.error('Organizer profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch organizer profile' });
  }
});

// Create or update organizer profile
router.post('/organizer/profile', async (req, res) => {
  const { companyName, companyDescription, website, contactEmail, contactPhone, businessLicense } = req.body;

  try {
    // Check if organizer profile already exists
    const existingOrganizer = await executeQuery(
      'SELECT organizer_id FROM event_organizers WHERE user_id = ?',
      [req.user.userId]
    );

    if (existingOrganizer.rows.length > 0) {
      // Update existing profile
      await executeQuery(
        `UPDATE event_organizers SET company_name = ?, company_description = ?, 
         website = ?, contact_email = ?, contact_phone = ?, 
         business_license = ?, updated_date = NOW() 
         WHERE user_id = ?`,
        [companyName, companyDescription, website, contactEmail, contactPhone, businessLicense, req.user.userId]
      );

      res.json({ message: 'Organizer profile updated successfully' });
    } else {
      // Create new profile (emulate trigger for event_organizers.organizer_id)
      // const organizerId = await getNextPrefixedId('event_organizers', 'organizer_id', 'ORG_');
      const organizerId = 'ORG_' + Date.now().toString(36).toUpperCase();

      await executeQuery(
        `INSERT INTO event_organizers (organizer_id, user_id, company_name, company_description, website, 
         contact_email, contact_phone, business_license) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [organizerId, req.user.userId, companyName, companyDescription, website, contactEmail, contactPhone, businessLicense]
      );

      res.status(201).json({ message: 'Organizer profile created successfully', organizerId });
    }
  } catch (error) {
    console.error('Organizer profile creation/update error:', error);
    res.status(500).json({ error: 'Failed to create/update organizer profile' });
  }
});

// Update organizer profile (same handler logic)
router.put('/organizer/profile', async (req, res) => {
  const { companyName, companyDescription, website, contactEmail, contactPhone, businessLicense } = req.body;
  try {
    const existingOrganizer = await executeQuery(
      'SELECT organizer_id FROM event_organizers WHERE user_id = ?',
      [req.user.userId]
    );
    if (existingOrganizer.rows.length > 0) {
      await executeQuery(
        `UPDATE event_organizers SET company_name = ?, company_description = ?, 
         website = ?, contact_email = ?, contact_phone = ?, 
         business_license = ?, updated_date = NOW() 
         WHERE user_id = ?`,
        [companyName, companyDescription, website, contactEmail, contactPhone, businessLicense, req.user.userId]
      );
      const refreshed = await executeQuery(
        `SELECT organizer_id, user_id, company_name, company_description, website, contact_email, 
                contact_phone, business_license, is_verified, verification_date, created_date, updated_date 
         FROM event_organizers WHERE user_id = ?`,
        [req.user.userId]
      );
      return res.json(refreshed.rows[0]);
    } else {
      const organizerId = await getNextPrefixedId('event_organizers', 'organizer_id', 'ORG_');
      await executeQuery(
        `INSERT INTO event_organizers (organizer_id, user_id, company_name, company_description, website, 
         contact_email, contact_phone, business_license) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [organizerId, req.user.userId, companyName, companyDescription, website, contactEmail, contactPhone, businessLicense]
      );
      return res.status(201).json({ message: 'Organizer profile created successfully', organizerId });
    }
  } catch (error) {
    console.error('Organizer profile update error:', error);
    res.status(500).json({ error: 'Failed to update organizer profile' });
  }
});

// Get organizer events
router.get('/organizer/events', async (req, res) => {
  try {
    // Organizer context already set

    const result = await executeQuery(
      `SELECT event_id, title, description, event_date, event_time, venue, location, category, 
              image_url, ticket_price, total_tickets, available_tickets, is_active, created_date, updated_date 
       FROM events WHERE created_by = ? ORDER BY event_date DESC`,
      [req.user.userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Organizer events fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch organizer events' });
  }
});

// Create new event as organizer
router.post('/organizer/events', async (req, res) => {
  // Accept both frontend naming and backend naming
  const title = req.body.title;
  const description = req.body.description;
  const eventDate = req.body.event_date || req.body.eventDate;
  const eventTime = req.body.event_time || req.body.eventTime;
  const venue = req.body.venue || req.body.location;
  const location = req.body.location;
  const category = req.body.category;
  const imageUrl = req.body.image_url || req.body.imageUrl;
  const ticketPrice = req.body.price || req.body.ticketPrice;
  const totalTickets = req.body.total_seats || req.body.totalTickets;
  const availableTickets = req.body.available_seats || req.body.availableTickets;

  try {
    // Organizer context already set

    // Check if organizer profile exists and is verified
    const organizerResult = await executeQuery(
      'SELECT is_verified FROM event_organizers WHERE user_id = ?',
      [req.user.userId]
    );

    if (organizerResult.rows.length === 0) {
      return res.status(400).json({ error: 'Organizer profile not found. Please complete your organizer profile first.' });
    }

    console.log(organizerResult.rows[0])
    if (organizerResult.rows[0].is_verified !== 'Y') {
      return res.status(400).json({ error: 'Organizer profile not verified. Please wait for verification.' });
    }

    // Emulate trigger for events.event_id
    // const eventId = await getNextPrefixedId('events', 'event_id', 'EVT_');
    const eventId = 'EVT_' + Date.now().toString(36).toUpperCase();
    
    await executeQuery(
      `INSERT INTO events (event_id, title, description, event_date, event_time, venue, location, category, 
       image_url, ticket_price, total_tickets, available_tickets, is_active, created_by) 
       VALUES (?, ?, ?, STR_TO_DATE(?, '%Y-%m-%d'), ?, ?, ?, ?, ?, ?, ?, ?, 'Y', ?)`,
      [eventId, title, description, eventDate, eventTime, venue, location, category, imageUrl, ticketPrice, totalTickets, availableTickets, req.user.userId]
    );

    res.status(201).json({ message: 'Event created successfully', eventId });
  } catch (error) {
    console.error('Event creation error:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update organizer event
router.put('/organizer/events/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, eventDate, eventTime, venue, location, category, imageUrl, ticketPrice, totalTickets, isActive } = req.body;

  try {
    // Check if user has organizer role
    const userRoles = req.user.roles || [];
    if (!userRoles.includes('Organizer') && !userRoles.includes('Admin')) {
      return res.status(403).json({ error: 'Organizer access required' });
    }

    // Verify event ownership (unless admin)
    if (!userRoles.includes('Admin')) {
      const eventResult = await executeQuery(
        'SELECT created_by FROM events WHERE event_id = ?',
        [id]
      );

      if (eventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }

      if (eventResult.rows[0].CREATED_BY !== req.user.userId) {
        return res.status(403).json({ error: 'You can only edit your own events' });
      }
    }

    await executeQuery(
      `UPDATE events SET title = ?, description = ?, 
       event_date = STR_TO_DATE(?, '%Y-%m-%d'), event_time = ?, 
       venue = ?, location = ?, category = ?, 
       image_url = ?, ticket_price = ?, total_tickets = ?, 
       is_active = ?, updated_date = NOW() 
       WHERE event_id = ?`,
      [title, description, eventDate, eventTime, venue, location, category, imageUrl, ticketPrice, totalTickets, isActive || 'Y', id]
    );

    res.json({ message: 'Event updated successfully' });
  } catch (error) {
    console.error('Event update error:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Get event registrations for organizer
router.get('/organizer/registrations', async (req, res) => {
  try {
    // Check if user has organizer role
    const userRoles = req.user.roles || [];
    if (!userRoles.includes('Organizer') && !userRoles.includes('Admin')) {
      return res.status(403).json({ error: 'Organizer access required' });
    }

    const result = await executeQuery(
      `SELECT er.registration_id, er.event_id, er.user_id, er.ticket_type, er.quantity, 
              er.total_amount, er.registration_date, er.payment_status, er.payment_method, 
              er.registration_status, er.notes,
              e.title as event_title, e.event_date, e.venue,
              u.username, u.first_name, u.last_name, u.email, u.phone 
       FROM event_registrations er 
       JOIN events e ON er.event_id = e.event_id 
       JOIN users u ON er.user_id = u.user_id 
       WHERE e.created_by = ? 
       ORDER BY er.registration_date DESC`,
      [req.user.userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Organizer registrations fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch registrations' });
  }
});

// Update registration status
router.put('/organizer/registrations/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  try {
    // Check if user has organizer role
    const userRoles = req.user.roles || [];
    if (!userRoles.includes('Organizer') && !userRoles.includes('Admin')) {
      return res.status(403).json({ error: 'Organizer access required' });
    }

    // Verify registration ownership through event
    const registrationResult = await executeQuery(
      `SELECT er.registration_id 
       FROM event_registrations er 
       JOIN events e ON er.event_id = e.event_id 
       WHERE er.registration_id = ? AND e.created_by = ?`,
      [id, req.user.userId]
    );

    if (registrationResult.rows.length === 0) {
      return res.status(404).json({ error: 'Registration not found or access denied' });
    }

    await executeQuery(
      'UPDATE event_registrations SET registration_status = ?, notes = ? WHERE registration_id = ?',
      [status, notes, id]
    );

    res.json({ message: 'Registration status updated successfully' });
  } catch (error) {
    console.error('Registration status update error:', error);
    res.status(500).json({ error: 'Failed to update registration status' });
  }
});

// Admin: verify organizer
router.put('/admin/organizers/:id/verify', async (req, res) => {
  const { id } = req.params;
  try {
    const roles = req.user.roles || [];
    if (!roles.includes('Admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const existing = await executeQuery(
      'SELECT organizer_id FROM event_organizers WHERE organizer_id = ?',
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Organizer not found' });
    }

    await executeQuery(
      `UPDATE event_organizers SET is_verified = 'Y', verification_date = CURDATE(), updated_date = NOW() WHERE organizer_id = ?`,
      [id]
    );

    const refreshed = await executeQuery(
      `SELECT organizer_id, user_id, company_name, company_description, website, contact_email, 
              contact_phone, business_license, is_verified, verification_date, created_date, updated_date 
       FROM event_organizers WHERE organizer_id = ?`,
      [id]
    );

    return res.json({ message: 'Organizer verified', organizer: refreshed.rows[0] });
  } catch (error) {
    console.error('Admin organizer verify error:', error);
    return res.status(500).json({ error: 'Failed to verify organizer' });
  }
});

export default router;
