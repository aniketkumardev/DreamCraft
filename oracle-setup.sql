-- Dream Craft Events Database Schema for Oracle SQL PLUS
-- This script creates all necessary tables for the event management system

-- Drop existing tables if they exist
DROP TABLE order_items CASCADE CONSTRAINTS;
DROP TABLE orders CASCADE CONSTRAINTS;
DROP TABLE event_tickets CASCADE CONSTRAINTS;
DROP TABLE events CASCADE CONSTRAINTS;
DROP TABLE users CASCADE CONSTRAINTS;

-- Create users table for authentication and user management
CREATE TABLE users (
    user_id VARCHAR2(50) PRIMARY KEY,
    username VARCHAR2(100) NOT NULL UNIQUE,
    email VARCHAR2(255) NOT NULL UNIQUE,
    password_hash VARCHAR2(255) NOT NULL,
    first_name VARCHAR2(100),
    last_name VARCHAR2(100),
    phone VARCHAR2(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create events table for storing event information
CREATE TABLE events (
    event_id VARCHAR2(50) PRIMARY KEY,
    title VARCHAR2(255) NOT NULL,
    description CLOB,
    event_date DATE NOT NULL,
    event_time VARCHAR2(10),
    venue VARCHAR2(255),
    location VARCHAR2(255),
    category VARCHAR2(100),
    image_url VARCHAR2(500),
    ticket_price NUMBER(10,2) DEFAULT 0,
    total_tickets NUMBER(10) DEFAULT 0,
    available_tickets NUMBER(10) DEFAULT 0,
    is_active CHAR(1) DEFAULT 'Y',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create event_tickets table for different ticket types
CREATE TABLE event_tickets (
    ticket_id VARCHAR2(50) PRIMARY KEY,
    event_id VARCHAR2(50) NOT NULL,
    ticket_type VARCHAR2(100) NOT NULL,
    price NUMBER(10,2) NOT NULL,
    quantity_available NUMBER(10) DEFAULT 0,
    quantity_sold NUMBER(10) DEFAULT 0,
    description VARCHAR2(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(event_id)
);

-- Create orders table for storing order information
CREATE TABLE orders (
    order_id VARCHAR2(50) PRIMARY KEY,
    user_id VARCHAR2(50) NOT NULL,
    total_amount NUMBER(10,2) NOT NULL,
    status VARCHAR2(50) DEFAULT 'pending',
    payment_status VARCHAR2(50) DEFAULT 'pending',
    payment_method VARCHAR2(50),
    customer_name VARCHAR2(255),
    customer_email VARCHAR2(255),
    customer_phone VARCHAR2(20),
    billing_address CLOB,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_date TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Create order_items table for storing individual items in orders
CREATE TABLE order_items (
    order_item_id VARCHAR2(50) PRIMARY KEY,
    order_id VARCHAR2(50) NOT NULL,
    event_id VARCHAR2(50) NOT NULL,
    ticket_id VARCHAR2(50),
    quantity NUMBER(10) NOT NULL,
    unit_price NUMBER(10,2) NOT NULL,
    total_price NUMBER(10,2) NOT NULL,
    attendee_name VARCHAR2(255),
    attendee_email VARCHAR2(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(order_id),
    FOREIGN KEY (event_id) REFERENCES events(event_id),
    FOREIGN KEY (ticket_id) REFERENCES event_tickets(ticket_id)
);

-- Create indexes for better performance
CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_events_active ON events(is_active);
CREATE INDEX idx_events_category ON events(category);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_event ON order_items(event_id);
CREATE INDEX idx_event_tickets_event ON event_tickets(event_id);

-- Insert sample data for testing
INSERT INTO users (user_id, username, email, password_hash, first_name, last_name, phone) VALUES 
('USER001', 'admin', 'admin@dreamcraft.com', '$2a$10$rOvFTJg6/8SH5K4K5S5JdO5v9P6f9b7c8d9e0f1g2h3i4j5k6l7m8n9o0p', 'Admin', 'User', '1234567890');

INSERT INTO events (event_id, title, description, event_date, event_time, venue, location, category, image_url, ticket_price, total_tickets, available_tickets) VALUES 
('EVENT001', 'InnovateSphere - Tech & Beyond Summit', 'Dive into the future of technology at InnovateSphere, the ultimate summit for tech enthusiasts, innovators, and industry leaders. Explore the latest breakthroughs, engage with cutting-edge ideas, and connect with visionaries who are shaping the landscape of tomorrow.', TO_DATE('2024-12-15', 'YYYY-MM-DD'), '10:00 AM', 'Tech Convention Center', 'Dhaka, Bangladesh', 'Technology', '/images/innovatesphere.jpg', 1500.00, 500, 450);

INSERT INTO events (event_id, title, description, event_date, event_time, venue, location, category, image_url, ticket_price, total_tickets, available_tickets) VALUES 
('EVENT002', 'Elegant Evening Gala', 'Experience sophistication at its finest with our Elegant Evening Gala. A night of fine dining, entertainment, and networking with distinguished guests.', TO_DATE('2024-12-20', 'YYYY-MM-DD'), '7:00 PM', 'Grand Ballroom', 'Gulshan, Dhaka', 'Corporate', '/images/gala.jpg', 2500.00, 200, 180);

INSERT INTO events (event_id, title, description, event_date, event_time, venue, location, category, image_url, ticket_price, total_tickets, available_tickets) VALUES 
('EVENT003', 'Creative Workshop Series', 'Unleash your creativity in our hands-on workshop series. Learn from industry experts and develop new skills in a collaborative environment.', TO_DATE('2024-12-10', 'YYYY-MM-DD'), '2:00 PM', 'Creative Studio', 'Banani, Dhaka', 'Workshop', '/images/workshop.jpg', 800.00, 100, 85);

INSERT INTO event_tickets (ticket_id, event_id, ticket_type, price, quantity_available, description) VALUES 
('TICKET001', 'EVENT001', 'General Admission', 1500.00, 300, 'Standard entry ticket with access to all sessions');

INSERT INTO event_tickets (ticket_id, event_id, ticket_type, price, quantity_available, description) VALUES 
('TICKET002', 'EVENT001', 'VIP Pass', 3000.00, 100, 'Premium access with front-row seating and networking lunch');

INSERT INTO event_tickets (ticket_id, event_id, ticket_type, price, quantity_available, description) VALUES 
('TICKET003', 'EVENT002', 'Standard Ticket', 2500.00, 150, 'Standard entry to the gala event');

INSERT INTO event_tickets (ticket_id, event_id, ticket_type, price, quantity_available, description) VALUES 
('TICKET004', 'EVENT003', 'Workshop Pass', 800.00, 100, 'Access to all workshop sessions and materials');

COMMIT;