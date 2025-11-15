-- MySQL schema for EventDB
-- Run: mysql -u root -p < mysql_schema.sql

CREATE DATABASE IF NOT EXISTS EventDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE EventDB;

-- Users
DROP TABLE IF EXISTS users;
CREATE TABLE users (
  user_id VARCHAR(50) PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone VARCHAR(20),
  address VARCHAR(500),
  city VARCHAR(100),
  date_of_birth DATE,
  gender CHAR(1),
  profile_image VARCHAR(500),
  is_active CHAR(1) DEFAULT 'Y',
  email_verified CHAR(1) DEFAULT 'N',
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
);

-- Roles
DROP TABLE IF EXISTS user_roles;
CREATE TABLE user_roles (
  role_id VARCHAR(50) PRIMARY KEY,
  role_name VARCHAR(50) UNIQUE NOT NULL,
  description VARCHAR(200),
  permissions TEXT,
  is_active CHAR(1) DEFAULT 'Y'
);

-- Role mappings
DROP TABLE IF EXISTS user_role_mappings;
CREATE TABLE user_role_mappings (
  mapping_id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  role_id VARCHAR(50) NOT NULL,
  assigned_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active CHAR(1) DEFAULT 'Y',
  CONSTRAINT fk_urm_user FOREIGN KEY (user_id) REFERENCES users(user_id),
  CONSTRAINT fk_urm_role FOREIGN KEY (role_id) REFERENCES user_roles(role_id)
);

-- Events
DROP TABLE IF EXISTS events;
CREATE TABLE events (
  event_id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  event_time VARCHAR(10),
  venue VARCHAR(200),
  location VARCHAR(200),
  category VARCHAR(100),
  image_url VARCHAR(500),
  ticket_price DECIMAL(10,2) DEFAULT 0,
  total_tickets INT DEFAULT 0,
  available_tickets INT DEFAULT 0,
  is_active CHAR(1) DEFAULT 'Y',
  created_by VARCHAR(50),
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
);

-- Event organizers
DROP TABLE IF EXISTS event_organizers;
CREATE TABLE event_organizers (
  organizer_id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  company_name VARCHAR(200),
  company_description TEXT,
  website VARCHAR(200),
  contact_email VARCHAR(100),
  contact_phone VARCHAR(20),
  business_license VARCHAR(100),
  is_verified CHAR(1) DEFAULT 'N',
  verification_date DATE,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_org_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Event registrations
DROP TABLE IF EXISTS event_registrations;
CREATE TABLE event_registrations (
  registration_id VARCHAR(50) PRIMARY KEY,
  event_id VARCHAR(50) NOT NULL,
  user_id VARCHAR(50) NOT NULL,
  ticket_type VARCHAR(50) DEFAULT 'General',
  quantity INT DEFAULT 1,
  total_amount DECIMAL(10,2) DEFAULT 0,
  registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  payment_status VARCHAR(20) DEFAULT 'Pending',
  payment_method VARCHAR(50),
  transaction_id VARCHAR(100),
  registration_status VARCHAR(20) DEFAULT 'Confirmed',
  notes VARCHAR(500),
  CONSTRAINT fk_reg_event FOREIGN KEY (event_id) REFERENCES events(event_id),
  CONSTRAINT fk_reg_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Shop products
DROP TABLE IF EXISTS shop_products;
CREATE TABLE shop_products (
  product_id VARCHAR(50) PRIMARY KEY,
  product_name VARCHAR(200) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  price DECIMAL(10,2) NOT NULL,
  stock_quantity INT DEFAULT 0,
  image_url VARCHAR(500),
  is_active CHAR(1) DEFAULT 'Y',
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
);

-- Shop orders
DROP TABLE IF EXISTS shop_orders;
CREATE TABLE shop_orders (
  order_id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  total_amount DECIMAL(10,2) NOT NULL,
  shipping_address VARCHAR(500),
  shipping_city VARCHAR(100),
  shipping_phone VARCHAR(20),
  order_status VARCHAR(50) DEFAULT 'Pending',
  payment_status VARCHAR(20) DEFAULT 'Pending',
  payment_method VARCHAR(50),
  transaction_id VARCHAR(100),
  notes VARCHAR(500),
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_shop_orders_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Shop order items
DROP TABLE IF EXISTS shop_order_items;
CREATE TABLE shop_order_items (
  item_id VARCHAR(50) PRIMARY KEY,
  order_id VARCHAR(50) NOT NULL,
  product_id VARCHAR(50) NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES shop_orders(order_id),
  CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES shop_products(product_id)
);

-- Contact messages
DROP TABLE IF EXISTS contact_messages;
CREATE TABLE contact_messages (
  message_id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  message_type VARCHAR(50) DEFAULT 'General',
  priority VARCHAR(20) DEFAULT 'Normal',
  status VARCHAR(20) DEFAULT 'New',
  assigned_to VARCHAR(50),
  response TEXT,
  response_date TIMESTAMP NULL,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
);

-- User sessions
DROP TABLE IF EXISTS user_sessions;
CREATE TABLE user_sessions (
  session_id VARCHAR(100) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  token VARCHAR(500) NOT NULL,
  ip_address VARCHAR(50),
  user_agent VARCHAR(500),
  login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  is_active CHAR(1) DEFAULT 'Y',
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Optional event tickets and generic orders for EventDetail routes
DROP TABLE IF EXISTS event_tickets;
CREATE TABLE event_tickets (
  ticket_id VARCHAR(50) PRIMARY KEY,
  event_id VARCHAR(50) NOT NULL,
  ticket_type VARCHAR(50) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity_available INT DEFAULT 0,
  quantity_sold INT DEFAULT 0,
  description TEXT,
  CONSTRAINT fk_et_event FOREIGN KEY (event_id) REFERENCES events(event_id)
);

DROP TABLE IF EXISTS orders;
CREATE TABLE orders (
  order_id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'completed',
  payment_status VARCHAR(50) DEFAULT 'paid',
  payment_method VARCHAR(50),
  customer_name VARCHAR(200),
  customer_email VARCHAR(100),
  customer_phone VARCHAR(20),
  billing_address VARCHAR(500),
  order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DROP TABLE IF EXISTS order_items;
CREATE TABLE order_items (
  order_item_id VARCHAR(50) PRIMARY KEY,
  order_id VARCHAR(50) NOT NULL,
  event_id VARCHAR(50) NOT NULL,
  ticket_id VARCHAR(50) NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_oi_order FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

-- Seed roles and admin user
INSERT INTO user_roles (role_id, role_name, description, permissions, is_active) VALUES
('ROLE_001', 'Admin', 'System Administrator', 'all', 'Y'),
('ROLE_002', 'Organizer', 'Event organizer', 'events,organizers,dashboard', 'Y'),
('ROLE_003', 'Customer', 'Regular customer', 'bookings,shop,profile', 'Y'),
('ROLE_004', 'Support', 'Support staff', 'messages,users,support', 'Y');

INSERT INTO users (user_id, username, email, password_hash, first_name, last_name, phone, address, city, is_active, email_verified)
VALUES ('USER_001', 'admin', 'admin@gmail.com', 'admin123', 'System', 'Administrator', '+8801234567890', 'Admin Office', 'Dhaka', 'Y', 'Y')
ON DUPLICATE KEY UPDATE email=email;

INSERT INTO user_role_mappings (mapping_id, user_id, role_id) VALUES ('MAP_001', 'USER_001', 'ROLE_001')
ON DUPLICATE KEY UPDATE role_id=role_id;

-- Sample INR products
INSERT INTO shop_products (product_id, product_name, description, category, price, stock_quantity, image_url, is_active) VALUES
('PROD_001', 'Event T-Shirt', 'Premium quality cotton t-shirt with event branding', 'Apparel', CEIL(25.00 * 83.50), 100, 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Premium%20cotton%20t-shirt%20with%20event%20branding%2C%20modern%20design%2C%20high%20quality&image_size=square', 'Y'),
('PROD_002', 'Event Cap', 'Stylish cap with embroidered event logo', 'Accessories', CEIL(15.00 * 83.50), 50, 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Stylish%20cap%20with%20embroidered%20logo%2C%20premium%20quality%2C%20modern%20design&image_size=square', 'Y'),
('PROD_003', 'Event Mug', 'Ceramic mug with custom event design', 'Merchandise', CEIL(12.00 * 83.50), 75, 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Ceramic%20coffee%20mug%20with%20custom%20event%20design%2C%20premium%20quality&image_size=square', 'Y');

INSERT INTO events (
    event_id, title, description, event_date, event_time, venue, location,
    category, ticket_price, total_tickets, available_tickets, image_url, created_by
)
VALUES
    ('EVT_001', 'Tech Conference 2024',
     'Annual technology conference featuring industry leaders',
     '2024-12-15', '09:00', 'Convention Center', 'Dhaka', 'Technology',
     CEIL(150.00 * 83.50), 500, 450,
     'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Technology%20conference%20banner%2C%20modern%20corporate%20design%2C%20professional%20look&image_size=landscape_16_9',
     'USER_001'),

    ('EVT_002', 'Music Festival',
     'Three-day music festival with top artists',
     '2024-12-20', '18:00', 'City Stadium', 'Chittagong', 'Music',
     CEIL(75.00 * 83.50), 2000, 1850,
     'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Music%20festival%20banner%2C%20vibrant%20colors%2C%20musical%20instruments%2C%20crowd%20energy&image_size=landscape_16_9',
     'USER_001'),

    ('EVT_003', 'Food Expo',
     'Culinary exhibition with local and international cuisine',
     '2024-12-25', '11:00', 'Exhibition Hall', 'Khulna', 'Food',
     CEIL(30.00 * 83.50), 800, 720,
     'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Food%20exhibition%20banner%2C%20delicious%20food%20displays%2C%20culinary%20arts&image_size=landscape_16_9',
     'USER_001');
