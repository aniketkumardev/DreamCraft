// Mock data for events when Oracle database is not available
export const mockEvents = [
  {
    event_id: 'EVT001',
    title: 'Summer Music Festival 2024',
    description: 'Join us for an unforgettable evening of live music featuring top artists from around the world. Experience the magic of summer nights with amazing performances.',
    event_date: '2024-12-15',
    event_time: '18:00',
    venue: 'Central Park Amphitheater',
    location: 'New York, NY',
    category: 'Music',
    image_url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Summer%20music%20festival%20with%20colorful%20stage%20lights%2C%20crowd%20of%20people%20enjoying%20outdoor%20concert%2C%20vibrant%20atmosphere&image_size=landscape_16_9',
    ticket_price: 75.00,
    total_tickets: 500,
    available_tickets: 450,
    is_active: 'Y'
  },
  {
    event_id: 'EVT002',
    title: 'Tech Innovation Summit',
    description: 'Explore the latest trends in technology and innovation. Network with industry leaders and discover cutting-edge solutions.',
    event_date: '2024-12-20',
    event_time: '09:00',
    venue: 'Convention Center',
    location: 'San Francisco, CA',
    category: 'Technology',
    image_url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Modern%20tech%20conference%20with%20sleek%20presentation%20stage%2C%20digital%20displays%2C%20professional%20audience%2C%20innovative%20atmosphere&image_size=landscape_16_9',
    ticket_price: 150.00,
    total_tickets: 200,
    available_tickets: 180,
    is_active: 'Y'
  },
  {
    event_id: 'EVT003',
    title: 'Food & Wine Tasting Experience',
    description: 'Indulge in a culinary journey featuring exquisite wines and gourmet cuisine from renowned chefs.',
    event_date: '2024-12-25',
    event_time: '19:00',
    venue: 'Grand Hotel Ballroom',
    location: 'Chicago, IL',
    category: 'Food & Drink',
    image_url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Elegant%20wine%20tasting%20event%20with%20beautifully%20arranged%20food%20displays%2C%20wine%20glasses%2C%20sophisticated%20atmosphere&image_size=landscape_16_9',
    ticket_price: 120.00,
    total_tickets: 150,
    available_tickets: 120,
    is_active: 'Y'
  },
  {
    event_id: 'EVT004',
    title: 'Art Gallery Opening Night',
    description: 'Be among the first to experience contemporary art masterpieces from emerging and established artists.',
    event_date: '2024-12-30',
    event_time: '17:00',
    venue: 'Modern Art Museum',
    location: 'Los Angeles, CA',
    category: 'Art',
    image_url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Sophisticated%20art%20gallery%20opening%20with%20modern%20artworks%2C%20elegant%20visitors%2C%20champagne%20reception%2C%20contemporary%20atmosphere&image_size=landscape_16_9',
    ticket_price: 45.00,
    total_tickets: 300,
    available_tickets: 250,
    is_active: 'Y'
  },
  {
    event_id: 'EVT005',
    title: 'New Year\'s Eve Gala 2025',
    description: 'Welcome 2025 in style with our spectacular New Year\'s Eve celebration featuring live entertainment, dinner, and countdown.',
    event_date: '2024-12-31',
    event_time: '20:00',
    venue: 'Luxury Hotel Grand Ballroom',
    location: 'Miami, FL',
    category: 'Celebration',
    image_url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Glamorous%20New%20Year%20Eve%20gala%20with%20elegant%20decorations%2C%20champagne%20toasts%2C%20sophisticated%20crowd%2C%20festive%20atmosphere&image_size=landscape_16_9',
    ticket_price: 200.00,
    total_tickets: 400,
    available_tickets: 350,
    is_active: 'Y'
  }
];

export const mockTickets = [
  {
    ticket_id: 'TIC001',
    event_id: 'EVT001',
    ticket_type: 'General Admission',
    price: 75.00,
    quantity_available: 200,
    quantity_sold: 50,
    description: 'Access to all general areas of the festival'
  },
  {
    ticket_id: 'TIC002',
    event_id: 'EVT001',
    ticket_type: 'VIP Pass',
    price: 150.00,
    quantity_available: 100,
    quantity_sold: 25,
    description: 'VIP seating, backstage access, and premium amenities'
  },
  {
    ticket_id: 'TIC003',
    event_id: 'EVT002',
    ticket_type: 'Standard Pass',
    price: 150.00,
    quantity_available: 150,
    quantity_sold: 20,
    description: 'Full access to all summit sessions and networking events'
  },
  {
    ticket_id: 'TIC004',
    event_id: 'EVT003',
    ticket_type: 'Tasting Experience',
    price: 120.00,
    quantity_available: 120,
    quantity_sold: 30,
    description: 'Complete food and wine tasting experience with chef demonstrations'
  }
];

export const mockOrders = [
  {
    order_id: 'ORD001',
    user_id: 'USER001',
    total_amount: 225.00,
    status: 'completed',
    payment_status: 'paid',
    payment_method: 'credit_card',
    customer_name: 'John Doe',
    customer_email: 'john@example.com',
    customer_phone: '+1-555-123-4567',
    billing_address: '123 Main St, New York, NY',
    order_date: '2024-12-01T10:30:00Z',
    payment_date: '2024-12-01T10:35:00Z'
  }
];

// Mock database functions
export async function mockExecuteQuery(sql, binds = []) {
  // Simulate database delay
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // Mock response based on SQL query
  if (sql.includes('FROM events')) {
    return { rows: mockEvents };
  }
  
  if (sql.includes('FROM event_tickets')) {
    return { rows: mockTickets };
  }
  
  if (sql.includes('FROM orders')) {
    return { rows: mockOrders };
  }
  
  // Default empty response
  return { rows: [] };
}