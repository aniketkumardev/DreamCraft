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
  payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  shipping_address VARCHAR(500),
  shipping_city VARCHAR(200),
  shipping_phone VARCHAR(20),

  order_status VARCHAR(50) DEFAULT 'Delivered',
  transaction_id VARCHAR(100),
  notes TEXT,

  product_id TEXT,
  quantity TEXT,
  event_id TEXT,

  total_price DECIMAL(10,2)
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
INSERT INTO users (
  user_id, username, email, password_hash, first_name, last_name, phone,
  address, city, date_of_birth, gender, profile_image,
  is_active, email_verified, created_date, updated_date
)
VALUES
-- USER_001
(
  'USER_001', 'admin', 'admin@gmail.com', 'admin123',
  'System', 'Administrator', '+918759568547',
  'Admin Office', 'Kolkata',
  NULL, NULL, NULL,
  'Y', 'Y',
  '2025-11-14 10:29:26', '2025-11-14 11:59:01'
),

-- USER_002
(
  'USER_002', 'Organizer', 'organizer@gmail.com', 'organizer123',
  'System', 'Organizer', '+9198124567890',
  'Organizers Office', 'Salt Lake Sector 5',
  NULL, NULL, NULL,
  'Y', 'Y',
  '2025-11-14 12:00:41', NULL
),

-- USER_003
(
  'USER_003', 'Customer', 'customer@gmail.com', 'customer123',
  'Customer', 'Support', '+9198124567890',
  'Customers Office', 'Salt Lake Sector 5',
  NULL, NULL, NULL,
  'Y', 'Y',
  '2025-11-14 12:01:58', NULL
),

-- USER_004
(
  'USER_004', 'Support', 'support@gmail.com', 'support123',
  'Support', 'Office', '+9199587567890',
  'Supports Office', 'Salt Lake Sector 5',
  NULL, NULL, NULL,
  'Y', 'Y',
  '2025-11-14 12:03:15', NULL
),

-- USER_MHYF3Y4X
(
  'USER_MHYF3Y4X', 'Aniket', 'aniket@gmail.com', 'aniket',
  'ANIKET', 'SHAW', '+918754758547',
  'Salt lake sector5', 'Kolkata',
  NULL, NULL, NULL,
  'Y', 'Y',
  '2025-11-14 10:58:58', '2025-11-14 12:00:05'
);

-- Insert User_roles
INSERT INTO user_roles (
  role_id, role_name, description, permissions, is_active
)
VALUES
-- ROLE_001
(
  'ROLE_001', 'Admin',
  'System Administrator',
  'all',
  'Y'
),

-- ROLE_002
(
  'ROLE_002', 'Organizer',
  'Event organizer',
  'events,organizers,dashboard',
  'Y'
),

-- ROLE_003
(
  'ROLE_003', 'Customer',
  'Regular customer',
  'bookings,shop,profile',
  'Y'
),

-- ROLE_004
(
  'ROLE_004', 'Support',
  'Support staff',
  'messages,users,support',
  'Y'
);

-- Insert in user_role_mappings
INSERT INTO user_role_mappings (
  mapping_id, user_id, role_id, assigned_date, is_active
)
VALUES
-- MAP_001
(
  'MAP_001', 'USER_001', 'ROLE_001',
  '2025-11-14 10:29:26',
  'Y'
),

-- MAP_002
(
  'MAP_002', 'USER_002', 'ROLE_002',
  '2025-11-14 12:04:29',
  'Y'
),

-- MAP_003
(
  'MAP_003', 'USER_003', 'ROLE_003',
  '2025-11-14 12:04:29',
  'Y'
),

-- MAP_004
(
  'MAP_004', 'USER_004', 'ROLE_004',
  '2025-11-14 12:04:29',
  'Y'
);

-- Insert in Events
INSERT INTO events (
  event_id, title, description, event_date, event_time,
  venue, location, category, image_url,
  ticket_price, total_tickets, available_tickets,
  is_active, created_by, created_date, updated_date
)
VALUES

-- EVT_001
(
  'EVT_001',
  'Tech Conference 2024',
  'Annual technology conference featuring industry leaders',
  '2026-01-09',
  '09:00',
  'Convention Center',
  'Howrah',
  'Technology',
  'https://dream-craft-event.web.app/assets/slider1-ZPRZHCGm.jpg',
  850.00, 500, 450,
  'Y',
  'USER_001',
  '2025-11-14 10:31:08',
  '2025-11-14 13:44:51'
),

-- EVT_002
(
  'EVT_002',
  'Music Festival',
  'Three-day music festival with top artists',
  '2026-01-12',
  '18:00',
  'City Stadium',
  'Asansol',
  'Music',
  'https://c.ndtvimg.com/2022-04/3uvghvj8_coachella-afp_625x300_16_April_22.jpg?im=Resize=(1230,900)',
  780.00, 2000, 1850,
  'Y',
  'USER_001',
  '2025-11-14 10:31:08',
  '2025-11-14 13:46:17'
),

-- EVT_003
(
  'EVT_003',
  'Fashion Showcase',
  'Culinary exhibition with local and international cuisine',
  '2026-01-22',
  '11:00',
  'Exhibition Hall',
  'Kalyani',
  'Fashion',
  'https://hips.hearstapps.com/hmg-prod/images/gettyimages-854189198-1535705667.jpg',
  650.00, 800, 720,
  'Y',
  'USER_001',
  '2025-11-14 10:31:08',
  '2025-11-14 13:50:50'
),

-- EVT_004
(
  'EVT_004',
  'Art and Culture Festival',
  'Immerse in art and culture at our festival. Enjoy live performances, diverse art, and cultural displays from global talent. A vibrant celebration of creativity awaits.',
  '2025-12-15',
  '09:00',
  'Convention Center',
  'Kolkata',
  'Cultural',
  'https://sidwellhorizon.org/wp-content/uploads/2023/10/Screenshot-2023-02-28-134748_FD871725-5056-BF65-D63E6A8D9B3EE979_fd880673-5056-bf65-d64260e7963fb5c1.jpg',
  919.00, 800, 549,
  'Y',
  'USER_001',
  '2025-11-14 12:18:19',
  '2025-11-14 23:14:51'
),

-- EVT_005
(
  'EVT_005',
  'Science and Discovery Expo',
  'Dive into science at the Discovery Expo. Explore interactive exhibits, witness awe-inspiring experiments, and ignite your curiosity for a day of scientific discovery.',
  '2025-12-20',
  '18:00',
  'City Stadium',
  'Kolkata',
  'Science',
  'https://www.madscience.org/uploads/images/50ea804e-fd36-44ff-aaea-18578a92d46e.jpg',
  418.00, 2000, 1849,
  'Y',
  'USER_001',
  '2025-11-14 12:18:19',
  '2025-11-14 23:17:00'
),

-- EVT_006
(
  'EVT_006',
  'Entrepreneurship Summit',
  'Empower your entrepreneurial spirit at the Summit. Connect with successful entrepreneurs, attend workshops, and gain insights into building successful ventures.',
  '2026-01-15',
  '11:00',
  'Exhibition Hall',
  'Durgapur',
  'Entrepreneurship',
  'https://images.inc.com/uploaded_files/image/1920x1080/ges-01-2016_98454.jpg',
  835.00, 800, 720,
  'Y',
  'USER_001',
  '2025-11-14 12:18:19',
  NULL
),

-- EVT_MHYV81HZ
(
  'EVT_MHYV81HZ',
  'Film Buff Movie Marathon',
  'Indulge in a movie marathon for film enthusiasts. Enjoy back-to-back screenings of classic and contemporary films in a cinematic atmosphere for a day of cinematic delight.',
  '2025-11-30',
  '09:00',
  'City Centre Hall',
  'Bardhamman',
  'Cinema',
  'https://worldclassvip.com/wp-content/uploads/2020/03/World-Class-Blog-Disney-Movie-Marathon.jpg',
  500.00, 300, 270,
  'N',
  'USER_MHYF3Y4X',
  '2025-11-14 18:30:03',
  NULL
),

-- EVT_MHYZPQN5
(
  'EVT_MHYZPQN5',
  'Green Living Expo',
  'Explore sustainable living at the Green Expo. Learn about eco-friendly products, attend workshops, and contribute to a greener future for a healthier planet.',
  '2025-11-20',
  '09:00',
  'Salt Lake Sctor 5',
  'Kolkata',
  'Workshop',
  'https://www.futurarc.com/wp-content/uploads/2019/02/Happ_A-Green-lifestyle_NovDec2016-copycopy.jpg',
  550.00, 450, NULL,
  'Y',
  'USER_002',
  '2025-11-14 20:35:47',
  '2025-11-14 20:38:23'
);

-- Insert in even_organizers
INSERT INTO event_organizers (
  organizer_id, user_id, company_name, company_description,
  website, contact_email, contact_phone, business_license,
  is_verified, verification_date, created_date, updated_date
)
VALUES

-- ORG_001
(
  'ORG_001',
  'USER_MHYF3Y4X',
  'Techno Event',
  'Techno Event is an Event Organizer.',
  NULL,
  'technoevent@gmail.com',
  '+918753264895',
  'BGJS45856975',
  'N',
  NULL,
  '2025-11-14 19:29:48',
  NULL
),

-- ORG_999
(
  'ORG_999',
  'USER_002',
  'OFFICIAL ORGANIZER',
  'WE ARE THE DREAM CRAFT OFFICIAL ORGANIZER',
  NULL,
  'organizer@gmail.com',
  '+9198124567890',
  'GDFS7584965',
  'Y',
  '2005-11-12',
  '2025-11-14 19:29:48',
  NULL
);

--Insert in shop_products
INSERT INTO shop_products (
  product_id, product_name, description, category,
  price, stock_quantity, image_url,
  is_active, created_date, updated_date
)
VALUES

-- PRD_001
(
  'PRD_001',
  'Event Balloons Pack (100 pcs)',
  'High-quality multi-color balloons suitable for festivals, parties, and events.',
  'Decorations',
  350.00,
  299,
  'https://i.ibb.co/rm6HMYW/Balloons.jpg',
  'Y',
  '2025-11-14 14:11:48',
  '2025-11-14 23:27:27'
),

-- PRD_002
(
  'PRD_002',
  'Premium Fireworks Set',
  'A complete firework combo including sparklers, fountains, and sky shots.',
  'Fireworks',
  2800.00,
  100,
  'https://i.ibb.co/RHzkf3r/Fireworks.jpg',
  'Y',
  '2025-11-14 14:11:48',
  NULL
),

-- PRD_003
(
  'PRD_003',
  'Color Splash Powder Pack',
  'Vibrant, safe, non-toxic color powder for celebrations and Holi events.',
  'Color Splash',
  600.00,
  497,
  'https://i.ibb.co/F3GxG8W/Color-Splash.jpg',
  'Y',
  '2025-11-14 14:11:48',
  '2025-11-15 00:24:50'
),

-- PRD_004
(
  'PRD_004',
  'Birthday Party Essentials Kit',
  'Includes candles, banners, confetti, hats, and decoration items.',
  'Birthday Items',
  750.00,
  347,
  'https://i.ibb.co/hmrZfy0/Birthday-Attributes.jpg',
  'Y',
  '2025-11-14 14:11:48',
  '2025-11-14 23:27:27'
),

-- PRD_005
(
  'PRD_005',
  'Large Party Tent (30x20 ft)',
  'Durable waterproof tent suitable for outdoor events, gatherings, and functions.',
  'Tents',
  4800.00,
  20,
  'https://i.ibb.co/G5JrNjB/Party-Tents.jpg',
  'Y',
  '2025-11-14 14:11:48',
  NULL
),

-- PRD_006
(
  'PRD_006',
  'LED Decorative Lighting Set',
  'Energy-efficient LED lights ideal for weddings, festivals, and night events.',
  'Lighting',
  1500.00,
  200,
  'https://i.ibb.co/mzk8yyT/image.png',
  'Y',
  '2025-11-14 14:11:48',
  NULL
);

--Insert in contact_messages
INSERT INTO contact_messages (message_id, name, email, phone,subject, message, message_type, priority, status,assigned_to, response, response_date,  created_date, updated_date)
VALUES('MSG_001','ANIKET SHAW',  'aniket@gmail.com',  '04225741236','To become an organizer.','I want to become an organizer.','General','Normal','New',NULL,NULL,'2025-11-15 00:23:02',NULL,NULL);

-- Insert in user_sessions
INSERT INTO user_sessions (
  session_id, user_id, token, ip_address, user_agent,
  login_time, last_activity, expires_at, is_active
) VALUES
('SESS_MHYFTQXO','USER_001','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlcyI6W251bGxdLCJpYXQiOjE3NjMwOTkzNDEsImV4cCI6MTc2MzcwNDE0MX0.cWUCmt4nlgbqyDFyf2j0yyC5xOh2tbo_Q_6mYXLv1sw','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 11:19:02','2025-11-14 11:19:02','2025-11-21 11:19:02','Y'),
('SESS_MHYGIOFI','USER_MHYF3Y4X','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSX01IWUYzWTRYIiwidXNlcm5hbWUiOiJBbmlrZXQiLCJlbWFpbCI6ImFuaWtldEBnbWFpbC5jb20iLCJyb2xlcyI6W10sImlhdCI6MTc2MzEwMDUwNSwiZXhwIjoxNzYzNzA1MzA1fQ.HjM9R05IKrSyYqOlZG8t8aMOe4P_7KQxRuCuBt7_qoI','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 11:38:25','2025-11-14 11:38:25','2025-11-21 11:38:25','Y'),
('SESS_MHYM384B','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9sZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzEwOTg2MSwiZXhwIjoxNzYzNzE0NjYxfQ.X087mDNvXdQmQpjeXK32MZ29agdloU2p3VVgzML2t6E','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 14:14:21','2025-11-14 14:14:21','2025-11-21 14:14:22','Y'),
('SESS_MHYN2GUZ','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9sZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzExMTUwNiwiZXhwIjoxNzYzNzE2MzA2fQ.lFG4YMTb4GSIvVOne3vBKYxZVwACHCdZ5BTv88xlIvU','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 14:41:46','2025-11-14 14:41:46','2025-11-21 14:41:46','Y'),
('SESS_MHYN61CX','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9sZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzExMTY3MiwiZXhwIjoxNzYzNzE2NDcyfQ.MFLOb5HkG_Zk83OPbChgBH4C965_p6q26Wyi-VR4SRA','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 14:44:32','2025-11-14 14:44:32','2025-11-21 14:44:33','Y'),
('SESS_MHYONO62','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9sZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzExNDE3NCwiZXhwIjoxNzYzNzE4OTc0fQ.d8SxP-d8t1hO4WsZ4zpQ28KgifxWfS_7EyCfVHRY7rU','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 15:26:15','2025-11-14 15:26:15','2025-11-21 15:26:15','Y'),
('SESS_MHYOQQHC','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9sZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzExNDMxNywiZXhwIjoxNzYzNzE5MTE3fQ.jFvbWTZu72dfyVrGEgKw2vqhuik7lrPor7x5J2chvI4','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 15:28:37','2025-11-14 15:28:37','2025-11-21 15:28:38','Y'),
('SESS_MHYOSY0S','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9sZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzExNDQyMSwiZXhwIjoxNzYzNzE5MjIxfQ.PXgZiRrzaKE415m-XzPqOmAOYoCj-3jo3bTLZjmKcso','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 15:30:21','2025-11-14 15:30:21','2025-11-21 15:30:21','Y'),
('SESS_MHYOY01Q','USER_001','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMSIsInVzZXJuYW1lIjoiYWRtaW4iLCJlbWFpbCI6ImFkbWluQGdtYWlsLmNvbSIsInJvbGVzIjpbIkFkbWluIl0sImlhdCI6MTc2MzExNDY1NiwiZXhwIjoxNzYzNzE5NDU2fQ.iRQsaVOcSNUgK2PXyhulINCmPcIVlAR0rXQrWp-muYU','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 15:34:16','2025-11-14 15:34:16','2025-11-21 15:34:17','Y'),
('SESS_MHYPG7WG','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9sZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzExNTUwNiwiZXhwIjoxNzYzNzIwMzA2fQ.SBQFtJMAiF7O9MWlnoIdZjTKEyulFKOXZICmou8tIJA','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 15:48:26','2025-11-14 15:48:26','2025-11-21 15:48:27','Y'),
('SESS_MHYPHKU9','USER_MHYF3Y4X','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSX01IWUYzWTRYIiwidXNlcm5hbWUiOiJBbmlrZXQiLCJlbWFpbCI6ImFuaWtldEBnbWFpbC5jb20iLCJyb2xlcyI6W10sImlhdCI6MTc2MzExNTU3MCwiZXhwIjoxNzYzNzIwMzcwfQ.q_spBqPAD4r-8CuL3zQu8BBWmdbxe1uKYAv4R2MiuXA','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 15:49:30','2025-11-14 15:49:30','2025-11-21 15:49:30','Y'),
('SESS_MHYPI4KX','USER_001','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMSIsInVzZXJuYW1lIjoiYWRtaW4iLCJlbWFpbCI6ImFkbWluQGdtYWlsLmNvbSIsInJvbGVzIjpbIkFkbWluIl0sImlhdCI6MTc2MzExNTU5NSwiZXhwIjoxNzYzNzIwMzk1fQ.Ul5FuFPPCVbAYDG2NmeCsLAxVYQ_hplyWbFvEQ9QhBg','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 15:49:55','2025-11-14 15:49:55','2025-11-21 15:49:56','Y'),
('SESS_MHYPILXJ','USER_001','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMSIsInVzZXJuYW1lIjoiYWRtaW4iLCJlbWFpbCI6ImFkbWluQGdtYWlsLmNvbSIsInJvbGVzIjpbIkFkbWluIl0sImlhdCI6MTc2MzExNTYxOCwiZXhwIjoxNzYzNzIwNDE4fQ.hhCz_PQscmN_vDnFU6kQMhlOr_uUr22XnRhWGyyRibU','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 15:50:18','2025-11-14 15:50:18','2025-11-21 15:50:18','Y'),
('SESS_MHYPMHZ5','USER_001','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMSIsInVzZXJuYW1lIjoiYWRtaW4iLCJlbWFpbCI6ImFkbWluQGdtYWlsLmNvbSIsInJvbGVzIjpbIkFkbWluIl0sImlhdCI6MTc2MzExNTc5OSwiZXhwIjoxNzYzNzIwNTk5fQ.uTYRNAYU9qJ_dNF3yxyVs_Xu0U23S6pc6L2v2UyidNc','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 15:53:19','2025-11-14 15:53:19','2025-11-21 15:53:20','Y'),
('SESS_MHYPMOD4','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9zZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzExNTgwOCwiZXhwIjoxNzYzNzIwNjA4fQ.ivnCnjWIyYr6tSEfo_9pNJjaAB29UKlig9FhsmuC1L0','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 15:53:28','2025-11-14 15:53:28','2025-11-21 15:53:28','Y'),
('SESS_MHYQ3J1I','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9zZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzExNjU5NCwiZXhwIjoxNzYzNzIxMzk0fQ.tPOUcmvxDWYqL9uXJRdOPqUgm34k3XtPafbni5GWwv8','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 16:06:34','2025-11-14 16:06:34','2025-11-21 16:06:34','Y'),
('SESS_MHYQ45DH','USER_001','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMSIsInVzZXJuYW1lIjoiYWRtaW4iLCJlbWFpbCI6ImFkbWluQGdtYWlsLmNvbSIsInJvbGVzIjpbIkFkbWluIl0sImlhdCI6MTc2MzExNjYyMywiZXhwIjoxNzYzNzIxNDIzfQ.H14-D4BF5JyUQNbrMnRcqdB6BOjbPK2DNJEuKEFKHYo','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 16:07:03','2025-11-14 16:07:03','2025-11-21 16:07:03','Y'),
('SESS_MHYRRRBY','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9zZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzExOTQwNCwiZXhwIjoxNzYzNzI0MjA0fQ.bzoIJBsxMCrjxU50bDy7SMxN7DcIgtaK9u_5dDEHw48','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 16:53:24','2025-11-14 16:53:24','2025-11-21 16:53:25','Y'),
('SESS_MHYS20CG','USER_MHYF3Y4X','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSX01IWUYzWTRYIiwidXNlcm5hbWUiOiJBbmlrZXQiLCJlbWFpbCI6ImFuaWtldEBnbWFpbC5jb20iLCJyb2xlcyI6W10sImlhdCI6MTc2MzExOTg4MiwiZXhwIjoxNzYzNzI0NjgyfQ.6gVoy7zPwj1IrjLYVnJWoyOzVMeHNJgCDnl4dV4PAiw','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 17:01:22','2025-11-14 17:01:22','2025-11-21 17:01:23','Y'),
('SESS_MHYS7SR7','USER_MHYF3Y4X','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSX01IWUYzWTRYIiwidXNlcm5hbWUiOiJBbmlrZXQiLCJlbWFpbCI6ImFuaWtldEBnbWFpbC5jb20iLCJyb2xlcyI6W10sImlhdCI6MTc2MzEyMDE1MiwiZXhwIjoxNzYzNzI0OTUyfQ.swEF23SM8r84rM_hScPsCrfOEsbBtsRCSQ6XbFAI1KA','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 17:05:52','2025-11-14 17:05:52','2025-11-21 17:05:53','Y'),
('SESS_MHYSO2BZ','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9zZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzEyMDkxMSwiZXhwIjoxNzYzNzI1NzExfQ.NQTmDUXXyzXAf4_oisQBOqsMDWTGI77ZhQA4XLx7bMY','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 17:18:31','2025-11-14 17:18:31','2025-11-21 17:18:32','Y'),
('SESS_MHYV1HU7','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9zZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzEyNDg5NywiZXhwIjoxNzYzNzI5Njk3fQ.m98JY-K_2NZPYDpO8YDwkRPkCXD9xmMtB7KyR8HIH0U','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 18:24:57','2025-11-14 18:24:57','2025-11-21 18:24:58','Y'),
('SESS_MHYV1UMJ','USER_MHYF3Y4X','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSX01IWUYzWTRYIiwidXNlcm5hbWUiOiJBbmlrZXQiLCJlbWFpbCI6ImFuaWtldEBnbWFpbC5jb20iLCJyb2xlcyI6W10sImlhdCI6MTc2MzEyNDkxNCwiZXhwIjoxNzYzNzI5NzE0fQ.Xa5Jwr5SuHeoquSgNkQOaMyOUrLX2EH8vU6ZyOyoJbA','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 18:25:14','2025-11-14 18:25:14','2025-11-21 18:25:14','Y'),
('SESS_MHYVA74T','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9zZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzEyNTMwMywiZXhwIjoxNzYzNzMwMTAzfQ.K10MMObWFwTSPHdNmyuq1vtBIgRw62irBVA3uDMaPgY','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 18:31:43','2025-11-14 18:31:43','2025-11-21 18:31:44','Y'),
('SESS_MHYWR0AU','USER_MHYF3Y4X','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSX01IWUYzWTRYIiwidXNlcm5hbWUiOiJBbmlrZXQiLCJlbWFpbCI6ImFuaWtldEBnbWFpbC5jb20iLCJyb2xlcyI6W10sImlhdCI6MTc2MzEyNzc2NywiZXhwIjoxNzYzNzMyNTY3fQ.pd0TQstttsjRSsxe7T0q3p-IvCDHyBqXGveOpXSFcVY','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 19:12:47','2025-11-14 19:12:47','2025-11-21 19:12:48','Y'),
('SESS_MHYXDG78','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9zZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzEyODgxNCwiZXhwIjoxNzYzNzMzNjE0fQ.SS5xvT1Gf2JAH0jPMh5dZPPHC0D2CAZewJ6E3k5ByN0','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 19:30:14','2025-11-14 19:30:14','2025-11-21 19:30:15','Y'),
('SESS_MHYYOIBH','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9zZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzEzMTAxMCwiZXhwIjoxNzYzNzM1ODEwfQ.inW27MgUSAg8LnDOV7KVbA2Otb_ZBCj6n8ixZxNDawg','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 20:06:50','2025-11-14 20:06:50','2025-11-21 20:06:50','Y'),
('SESS_MHYZUNQ5','USER_001','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMSIsInVzZXJuYW1lIjoiYWRtaW4iLCJlbWFpbCI6ImFkbWluQGdtYWlsLmNvbSIsInJvbGVzIjpbIkFkbWluIl0sImlhdCI6MTc2MzEzMjk3NiwiZXhwIjoxNzYzNzM3Nzc2fQ.QO8DaZIy1PzYaSWsH1MIf4Mo2ea1yCobqhX-YSthycA','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 20:39:36','2025-11-14 20:39:36','2025-11-21 20:39:37','Y'),
('SESS_MHYZVGXN','USER_MHYF3Y4X','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSX01IWUYzWTRYIiwidXNlcm5hbWUiOiJBbmlrZXQiLCJlbWFpbCI6ImFuaWtldEBnbWFpbC5jb20iLCJyb2xlcyI6W10sImlhdCI6MTc2MzEzMzAxNCwiZXhwIjoxNzYzNzM3ODE0fQ.NJfV9jmHe_vuOB8ed5skjM4JA6TKRPG5syhSmwkdMyo','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 20:40:14','2025-11-14 20:40:14','2025-11-21 20:40:15','Y'),
('SESS_MHZ5TPW6','USER_002','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMiIsInVzZXJuYW1lIjoiT3JnYW5pemVyIiwiZW1haWwiOiJvcmdhbml6ZXJAZ21haWwuY29tIiwicm9zZXMiOlsiT3JnYW5pemVyIl0sImlhdCI6MTc2MzE0MzAxMCwiZXhwIjoxNzYzNzQ3ODEwfQ.ijEzNM10shAXQPvqZJPmwefNeBccs7YLJFT_GKK6Tok','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 23:26:50','2025-11-14 23:26:50','2025-11-21 23:26:51','Y'),
('SESS_MHZ5UQNQ','USER_001','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMSIsInVzZXJuYW1lIjoiYWRtaW4iLCJlbWFpbCI6ImFkbWluQGdtYWlsLmNvbSIsInJvbGVzIjpbIkFkbWluIl0sImlhdCI6MTc2MzE0MzA1OCwiZXhwIjoxNzYzNzQ3ODU4fQ.fjqEz2d5AXc7ATUFtj9EKIg7W24Vc8Z3pZQoOnWTXO4','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-14 23:27:38','2025-11-14 23:27:38','2025-11-21 23:27:38','Y'),
('SESS_MHZ7SRN8','USER_MHYF3Y4X','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSX01IWUYzWTRYIiwidXNlcm5hbWUiOiJBbmlrZXQiLCJlbWFpbCI6ImFuaWtldEBnbWFpbC5jb20iLCJyb2xlcyI6W10sImlhdCI6MTc2MzE0NjMyNSwiZXhwIjoxNzYzNzUxMTI1fQ.H46SKBHYq4sX2T8m1lxHNSqtYBTzTi40ylLLkmjpj1Y','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-15 00:22:05','2025-11-15 00:22:05','2025-11-22 00:22:05','Y'),
('SESS_MHZ7WQR3','USER_001','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJVU0VSXzAwMSIsInVzZXJuYW1lIjoiYWRtaW4iLCJlbWFpbCI6ImFkbWluQGdtYWlsLmNvbSIsInJvbGVzIjpbIkFkbWluIl0sImlhdCI6MTc2MzE0NjUxMCwiZXhwIjoxNzYzNzUxMzEwfQ.LbLfJx0gUyte1mHt2O7VjUlJge6HzJ-HLyVRmJebuEQ','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0','2025-11-15 00:25:10','2025-11-15 00:25:10','2025-11-22 00:25:11','Y');

--Insert in event_tickets
INSERT INTO event_tickets (
  ticket_id, event_id, ticket_type, price,
  quantity_available, quantity_sold, description
) VALUES
('TCK_EVT_MHYV81HZ', 'EVT_MHYV81HZ', 'General', 500.00, 300, 270,
 'Indulge in a movie marathon for film enthusiasts with back-to-back screenings of classic and contemporary films'),
('TCK_EVT_MHYZPQN5', 'EVT_MHYZPQN5', 'General', 550.00, 447, 3,
 'Explore sustainable living at the Green Expo with eco-friendly products and workshops for a greener future'),
('TCK_EVT001', 'EVT_001', 'General', 850.00, 500, 450,
 'Annual technology conference featuring industry leaders'),
('TCK_EVT002', 'EVT_002', 'General', 780.00, 2000, 1850,
 'Three-day music festival with top artists'),
('TCK_EVT003', 'EVT_003', 'General', 650.00, 800, 720,
 'Culinary exhibition with local and international cuisine'),
('TCK_EVT004', 'EVT_004', 'General', 919.00, 799, 551,
 'Immerse in art and culture at our festival with live performances and diverse displays'),
('TCK_EVT005', 'EVT_005', 'General', 418.00, 1999, 1851,
 'Dive into science at the Discovery Expo with interactive exhibits and experiments'),
('TCK_EVT006', 'EVT_006', 'General', 835.00, 800, 720,
 'Empower your entrepreneurial spirit with workshops and insights from successful entrepreneurs');

--insert in orders
INSERT INTO orders (
  order_id, user_id, total_amount, status, payment_status, payment_method,
  customer_name, customer_email, customer_phone, billing_address,
  order_date, payment_date, shipping_address, shipping_city, shipping_phone,
  order_status, transaction_id, notes, product_id, quantity, event_id, total_price
) VALUES
(
  'ORD_MHZ50T09', 'USER_MHYF3Y4X', 2700.00, 'completed', 'paid', 'Card',
  'ANIKET SHAW', 'aniket@gmail.com', '+918754758547', 'Salt Lake Secot 5',
  '2025-11-14 23:04:22', '2025-11-14 23:04:22', 'Salt Lake Secot 5', 'Kolkata', '+918754758547',
  'Delivered', 'TXN_J3T6V0J41B', NULL, 'PRD_004%PRD_003', '2%2', NULL, 2700.00
),
(
  'ORD_MHZ5EAOD', 'USER_MHYF3Y4X', 919.00, 'completed', 'paid', 'UPI',
  'ANIKET SHAW', 'aniket@gmail.com', '+918754758547', 'Salt Lake Secot 5',
  '2025-11-14 23:14:51', '2025-11-14 23:14:51', 'Salt Lake Secot 5', 'Kolkata', '+918754758547',
  'Delivered', 'TXN_NYUGUG1X53A', NULL, NULL, '1', 'EVT_004', 919.00
),
(
  'ORD_MHZ5FQML', 'USER_MHYF3Y4X', 550.00, 'completed', 'paid', 'Cash',
  'ANIKET SHAW', 'aniket@gmail.com', '+918754758547', 'Salt Lake Secot 5',
  '2025-11-14 23:15:58', '2025-11-14 23:15:58', 'Salt Lake Secot 5', 'Kolkata', '+918754758547',
  'Delivered', 'TXN_DGPHEEW5XX7', NULL, NULL, '1', 'EVT_MHYZPQN5', 550.00
),
(
  'ORD_MHZ5H2GI', 'USER_MHYF3Y4X', 418.00, 'completed', 'paid', 'Cash',
  'ANIKET SHAW', 'aniket@gmail.com', '+918754758547', 'Salt Lake Secot 5',
  '2025-11-14 23:17:00', '2025-11-14 23:17:00', 'Salt Lake Secot 5', 'Kolkata', '+918754758547',
  'Delivered', 'TXN_3DKWF5ZDHE', NULL, NULL, '1', 'EVT_005', 418.00
),
(
  'ORD_MHZ5U5C4', 'USER_002', 1100.00, 'completed', 'paid', 'Card',
  'System Organizer', 'organizer@gmail.com', '+9198124567890', 'Salt Lake Secot 5',
  '2025-11-14 23:27:10', '2025-11-14 23:27:10', 'Salt Lake Secot 5', 'Kolkata', '+9198124567890',
  'Delivered', 'TXN_29CMPI8KEXP', NULL, NULL, '2', 'EVT_MHYZPQN5', 1100.00
),
(
  'ORD_MHZ5UI4C', 'USER_002', 1100.00, 'completed', 'paid', 'UPI',
  'System Organizer', 'organizer@gmail.com', '+9198124567890', 'Salt Lake Secot 5',
  '2025-11-14 23:27:27', '2025-11-14 23:27:27', 'Salt Lake Secot 5', 'Kolkata', '+9198124567890',
  'Delivered', 'TXN_1BYWG4G4QAK', NULL, 'PRD_004%PRD_001', '1%1', NULL, 1100.00
),
(
  'ORD_MHZ7WAUI', 'USER_MHYF3Y4X', 600.00, 'completed', 'paid', 'UPI',
  'ANIKET SHAW', 'aniket@gmail.com', '+918754758547', 'Salt Lake Secot 5',
  '2025-11-15 00:24:50', '2025-11-15 00:24:50', 'Salt Lake Secot 5', 'Kolkata', '+918754758547',
  'Delivered', 'TXN_TPNCUTT7O4J', NULL, 'PRD_003', '1', NULL, 600.00
);
