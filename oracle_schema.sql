SET DEFINE OFF;
-- Dream Craft Events Database Schema for Oracle SQL Plus
-- This script creates all necessary tables for the complete event management system

-- Drop existing tables if they exist (in correct order due to foreign keys)
BEGIN
  EXECUTE IMMEDIATE 'DROP TABLE event_registrations CASCADE CONSTRAINTS';
  EXECUTE IMMEDIATE 'DROP TABLE event_organizers CASCADE CONSTRAINTS';
  EXECUTE IMMEDIATE 'DROP TABLE shop_orders CASCADE CONSTRAINTS';
  EXECUTE IMMEDIATE 'DROP TABLE shop_order_items CASCADE CONSTRAINTS';
  EXECUTE IMMEDIATE 'DROP TABLE shop_products CASCADE CONSTRAINTS';
  EXECUTE IMMEDIATE 'DROP TABLE contact_messages CASCADE CONSTRAINTS';
  EXECUTE IMMEDIATE 'DROP TABLE user_roles CASCADE CONSTRAINTS';
  EXECUTE IMMEDIATE 'DROP TABLE users CASCADE CONSTRAINTS';
  EXECUTE IMMEDIATE 'DROP TABLE events CASCADE CONSTRAINTS';
EXCEPTION
  WHEN OTHERS THEN
    NULL; -- Ignore errors if tables don't exist
END;
/

-- Create events table with enhanced structure
CREATE TABLE events (
  event_id VARCHAR2(50) PRIMARY KEY,
  title VARCHAR2(200) NOT NULL,
  description CLOB,
  event_date DATE NOT NULL,
  event_time VARCHAR2(10),
  venue VARCHAR2(200),
  location VARCHAR2(200),
  category VARCHAR2(100),
  image_url VARCHAR2(500),
  ticket_price NUMBER(10,2) DEFAULT 0,
  total_tickets NUMBER(10) DEFAULT 0,
  available_tickets NUMBER(10) DEFAULT 0,
  is_active CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y', 'N')),
  created_by VARCHAR2(50),
  created_date DATE DEFAULT SYSDATE,
  updated_date DATE DEFAULT SYSDATE
);

-- Create users table
CREATE TABLE users (
  user_id VARCHAR2(50) PRIMARY KEY,
  username VARCHAR2(50) UNIQUE NOT NULL,
  email VARCHAR2(100) UNIQUE NOT NULL,
  password_hash VARCHAR2(255) NOT NULL,
  first_name VARCHAR2(100),
  last_name VARCHAR2(100),
  phone VARCHAR2(20),
  address VARCHAR2(500),
  city VARCHAR2(100),
  date_of_birth DATE,
  gender CHAR(1) CHECK (gender IN ('M', 'F', 'O')),
  profile_image VARCHAR2(500),
  is_active CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y', 'N')),
  email_verified CHAR(1) DEFAULT 'N' CHECK (email_verified IN ('Y', 'N')),
  created_date DATE DEFAULT SYSDATE,
  updated_date DATE DEFAULT SYSDATE
);

-- Create user roles table
CREATE TABLE user_roles (
  role_id VARCHAR2(50) PRIMARY KEY,
  role_name VARCHAR2(50) UNIQUE NOT NULL,
  description VARCHAR2(200),
  permissions CLOB,
  is_active CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y', 'N'))
);

-- Create user-role mapping table
CREATE TABLE user_role_mappings (
  mapping_id VARCHAR2(50) PRIMARY KEY,
  user_id VARCHAR2(50) NOT NULL,
  role_id VARCHAR2(50) NOT NULL,
  assigned_date DATE DEFAULT SYSDATE,
  is_active CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y', 'N')),
  FOREIGN KEY (user_id) REFERENCES users(user_id),
  FOREIGN KEY (role_id) REFERENCES user_roles(role_id),
  UNIQUE(user_id, role_id)
);

-- Create event organizers table
CREATE TABLE event_organizers (
  organizer_id VARCHAR2(50) PRIMARY KEY,
  user_id VARCHAR2(50) NOT NULL,
  company_name VARCHAR2(200),
  company_description CLOB,
  website VARCHAR2(200),
  contact_email VARCHAR2(100),
  contact_phone VARCHAR2(20),
  business_license VARCHAR2(100),
  is_verified CHAR(1) DEFAULT 'N' CHECK (is_verified IN ('Y', 'N')),
  verification_date DATE,
  created_date DATE DEFAULT SYSDATE,
  updated_date DATE DEFAULT SYSDATE,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Create event registrations table
CREATE TABLE event_registrations (
  registration_id VARCHAR2(50) PRIMARY KEY,
  event_id VARCHAR2(50) NOT NULL,
  user_id VARCHAR2(50) NOT NULL,
  ticket_type VARCHAR2(50) DEFAULT 'General',
  quantity NUMBER(5) DEFAULT 1,
  total_amount NUMBER(10,2) DEFAULT 0,
  registration_date DATE DEFAULT SYSDATE,
  payment_status VARCHAR2(20) DEFAULT 'Pending' CHECK (payment_status IN ('Pending', 'Paid', 'Failed', 'Refunded')),
  payment_method VARCHAR2(50),
  transaction_id VARCHAR2(100),
  registration_status VARCHAR2(20) DEFAULT 'Confirmed' CHECK (registration_status IN ('Confirmed', 'Cancelled', 'Waitlisted')),
  notes VARCHAR2(500),
  FOREIGN KEY (event_id) REFERENCES events(event_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Create shop products table
CREATE TABLE shop_products (
  product_id VARCHAR2(50) PRIMARY KEY,
  product_name VARCHAR2(200) NOT NULL,
  description CLOB,
  category VARCHAR2(100),
  price NUMBER(10,2) NOT NULL,
  stock_quantity NUMBER(10) DEFAULT 0,
  image_url VARCHAR2(500),
  is_active CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y', 'N')),
  created_date DATE DEFAULT SYSDATE,
  updated_date DATE DEFAULT SYSDATE
);

-- Create shop orders table
CREATE TABLE shop_orders (
  order_id VARCHAR2(50) PRIMARY KEY,
  user_id VARCHAR2(50) NOT NULL,
  order_date DATE DEFAULT SYSDATE,
  total_amount NUMBER(10,2) NOT NULL,
  shipping_address VARCHAR2(500),
  shipping_city VARCHAR2(100),
  shipping_phone VARCHAR2(20),
  order_status VARCHAR2(50) DEFAULT 'Pending' CHECK (order_status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
  payment_status VARCHAR2(20) DEFAULT 'Pending' CHECK (payment_status IN ('Pending', 'Paid', 'Failed', 'Refunded')),
  payment_method VARCHAR2(50),
  transaction_id VARCHAR2(100),
  notes VARCHAR2(500),
  created_date DATE DEFAULT SYSDATE,
  updated_date DATE DEFAULT SYSDATE,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Create shop order items table
CREATE TABLE shop_order_items (
  item_id VARCHAR2(50) PRIMARY KEY,
  order_id VARCHAR2(50) NOT NULL,
  product_id VARCHAR2(50) NOT NULL,
  quantity NUMBER(10) NOT NULL,
  unit_price NUMBER(10,2) NOT NULL,
  total_price NUMBER(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES shop_orders(order_id),
  FOREIGN KEY (product_id) REFERENCES shop_products(product_id)
);

-- Create contact messages table
CREATE TABLE contact_messages (
  message_id VARCHAR2(50) PRIMARY KEY,
  name VARCHAR2(100) NOT NULL,
  email VARCHAR2(100) NOT NULL,
  phone VARCHAR2(20),
  subject VARCHAR2(200) NOT NULL,
  message CLOB NOT NULL,
  message_type VARCHAR2(50) DEFAULT 'General' CHECK (message_type IN ('General', 'Support', 'Booking', 'Partnership', 'Feedback')),
  priority VARCHAR2(20) DEFAULT 'Normal' CHECK (priority IN ('Low', 'Normal', 'High', 'Urgent')),
  status VARCHAR2(20) DEFAULT 'New' CHECK (status IN ('New', 'In Progress', 'Resolved', 'Closed')),
  assigned_to VARCHAR2(50),
  response CLOB,
  response_date DATE,
  created_date DATE DEFAULT SYSDATE,
  updated_date DATE DEFAULT SYSDATE
);

-- Create user sessions table for authentication
CREATE TABLE user_sessions (
  session_id VARCHAR2(100) PRIMARY KEY,
  user_id VARCHAR2(50) NOT NULL,
  token VARCHAR2(500) NOT NULL,
  ip_address VARCHAR2(50),
  user_agent VARCHAR2(500),
  login_time DATE DEFAULT SYSDATE,
  last_activity DATE DEFAULT SYSDATE,
  expires_at DATE NOT NULL,
  is_active CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y', 'N')),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Insert default roles
INSERT ALL
    INTO user_roles (role_id, role_name, description, permissions)
        VALUES ('ROLE_001', 'Admin', 'System Administrator with full access', 'all')
    INTO user_roles (role_id, role_name, description, permissions)
        VALUES ('ROLE_002', 'Organizer', 'Event organizer with event management capabilities', 'events,organizers,dashboard')
    INTO user_roles (role_id, role_name, description, permissions)
        VALUES ('ROLE_003', 'Customer', 'Regular customer with booking and shopping capabilities', 'bookings,shop,profile')
    INTO user_roles (role_id, role_name, description, permissions)
        VALUES ('ROLE_004', 'Support', 'Support staff with message management capabilities', 'messages,users,support')
SELECT * FROM dual;

-- Insert default admin user (password: admin123)
INSERT INTO users (user_id, username, email, password_hash, first_name, last_name, phone, address, city, is_active, email_verified) VALUES 
('USER_001', 'admin', 'admin@dreamcraftevents.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'System', 'Administrator', '+8801234567890', 'Admin Office', 'Dhaka', 'Y', 'Y');

-- Assign admin role to default admin user
INSERT INTO user_role_mappings (mapping_id, user_id, role_id) VALUES 
('MAP_001', 'USER_001', 'ROLE_001');

-- Insert sample shop products with INR prices (ceiling values)
INSERT ALL
    INTO shop_products (product_id, product_name, description, category, price, stock_quantity, image_url)
    VALUES (
        'PROD_001',
        'Event T-Shirt',
        'Premium quality cotton t-shirt with event branding',
        'Apparel',
        CEIL(25.00 * 83.50),
        100,
        'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Premium%20cotton%20t-shirt%20with%20event%20branding%2C%20modern%20design%2C%20high%20quality&image_size=square'
    )
    INTO shop_products (product_id, product_name, description, category, price, stock_quantity, image_url)
    VALUES (
        'PROD_002',
        'Event Cap',
        'Stylish cap with embroidered event logo',
        'Accessories',
        CEIL(15.00 * 83.50),
        50,
        'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Stylish%20cap%20with%20embroidered%20logo%2C%20premium%20quality%2C%20modern%20design&image_size=square'
    )
    INTO shop_products (product_id, product_name, description, category, price, stock_quantity, image_url)
    VALUES (
        'PROD_003',
        'Event Mug',
        'Ceramic mug with custom event design',
        'Merchandise',
        CEIL(12.00 * 83.50),
        75,
        'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Ceramic%20coffee%20mug%20with%20custom%20event%20design%2C%20premium%20quality&image_size=square'
    )
    INTO shop_products (product_id, product_name, description, category, price, stock_quantity, image_url)
    VALUES (
        'PROD_004',
        'Event Badge',
        'Custom event badge with lanyard',
        'Accessories',
        CEIL(8.00 * 83.50),
        200,
        'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20event%20badge%20with%20lanyard%2C%20modern%20design&image_size=square'
    )
    INTO shop_products (product_id, product_name, description, category, price, stock_quantity, image_url)
    VALUES (
        'PROD_005',
        'Event Bag',
        'Canvas tote bag with event branding',
        'Bags',
        CEIL(20.00 * 83.50),
        60,
        'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Canvas%20tote%20bag%20with%20event%20branding%2C%20eco-friendly%2C%20modern%20design&image_size=square'
    )
SELECT * FROM dual;


-- Create indexes for better performance
CREATE INDEX idx_events_category ON events(category);
CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_events_active ON events(is_active);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_registrations_event ON event_registrations(event_id);
CREATE INDEX idx_registrations_user ON event_registrations(user_id);
CREATE INDEX idx_registrations_date ON event_registrations(registration_date);
CREATE INDEX idx_shop_orders_user ON shop_orders(user_id);
CREATE INDEX idx_shop_orders_status ON shop_orders(order_status);
CREATE INDEX idx_contact_messages_status ON contact_messages(status);
CREATE INDEX idx_contact_messages_type ON contact_messages(message_type);
CREATE INDEX idx_sessions_user ON user_sessions(user_id);
CREATE INDEX idx_sessions_token ON user_sessions(token);

SELECT index_name, table_name, column_name
FROM user_ind_columns
WHERE table_name = 'USERS'
ORDER BY index_name, column_position;

ALTER TABLE users DROP CONSTRAINT SYS_C008231;  -- drops UNIQUE on USERNAME
ALTER TABLE users DROP CONSTRAINT SYS_C008232;  -- drops UNIQUE on EMAIL

CREATE UNIQUE INDEX idx_users_username_unique ON users(username);
CREATE UNIQUE INDEX idx_users_email_unique    ON users(email);


-- Create sequences for auto-incrementing IDs
CREATE SEQUENCE seq_users START WITH 1000 INCREMENT BY 1;
CREATE SEQUENCE seq_events START WITH 1000 INCREMENT BY 1;
CREATE SEQUENCE seq_registrations START WITH 1000 INCREMENT BY 1;
CREATE SEQUENCE seq_products START WITH 1000 INCREMENT BY 1;
CREATE SEQUENCE seq_orders START WITH 1000 INCREMENT BY 1;
CREATE SEQUENCE seq_messages START WITH 1000 INCREMENT BY 1;
CREATE SEQUENCE seq_organizers START WITH 1000 INCREMENT BY 1;

BEGIN
  FOR seq IN (
    SELECT sequence_name
    FROM   user_sequences
    WHERE  sequence_name IN (
      'SEQ_USERS','SEQ_EVENTS','SEQ_REGISTRATIONS','SEQ_PRODUCTS',
      'SEQ_ORDERS','SEQ_MESSAGES','SEQ_ORGANIZERS'
    )
  ) LOOP
    EXECUTE IMMEDIATE 'DROP SEQUENCE ' || seq.sequence_name;
  END LOOP;
END;
/
-- Now create them (these will succeed because we dropped existing ones above)
CREATE SEQUENCE seq_users        START WITH 1001 INCREMENT BY 1;
CREATE SEQUENCE seq_events       START WITH 1000 INCREMENT BY 1;
CREATE SEQUENCE seq_registrations START WITH 1000 INCREMENT BY 1;
CREATE SEQUENCE seq_products     START WITH 1000 INCREMENT BY 1;
CREATE SEQUENCE seq_orders       START WITH 1000 INCREMENT BY 1;
CREATE SEQUENCE seq_messages     START WITH 1000 INCREMENT BY 1;
CREATE SEQUENCE seq_organizers   START WITH 1000 INCREMENT BY 1;

-- Create triggers for automatic ID generation
CREATE OR REPLACE TRIGGER trg_users_id
BEFORE INSERT ON users
FOR EACH ROW
BEGIN
  IF :NEW.user_id IS NULL THEN
    :NEW.user_id := 'USER_' || TO_CHAR(seq_users.NEXTVAL, 'FM000');
  END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_events_id
BEFORE INSERT ON events
FOR EACH ROW
BEGIN
  IF :NEW.event_id IS NULL THEN
    :NEW.event_id := 'EVT_' || TO_CHAR(seq_events.NEXTVAL, 'FM000');
  END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_registrations_id
BEFORE INSERT ON event_registrations
FOR EACH ROW
BEGIN
  IF :NEW.registration_id IS NULL THEN
    :NEW.registration_id := 'REG_' || TO_CHAR(seq_registrations.NEXTVAL, 'FM000');
  END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_products_id
BEFORE INSERT ON shop_products
FOR EACH ROW
BEGIN
  IF :NEW.product_id IS NULL THEN
    :NEW.product_id := 'PROD_' || TO_CHAR(seq_products.NEXTVAL, 'FM000');
  END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_orders_id
BEFORE INSERT ON shop_orders
FOR EACH ROW
BEGIN
  IF :NEW.order_id IS NULL THEN
    :NEW.order_id := 'ORD_' || TO_CHAR(seq_orders.NEXTVAL, 'FM000');
  END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_messages_id
BEFORE INSERT ON contact_messages
FOR EACH ROW
BEGIN
  IF :NEW.message_id IS NULL THEN
    :NEW.message_id := 'MSG_' || TO_CHAR(seq_messages.NEXTVAL, 'FM000');
  END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_organizers_id
BEFORE INSERT ON event_organizers
FOR EACH ROW
BEGIN
  IF :NEW.organizer_id IS NULL THEN
    :NEW.organizer_id := 'ORG_' || TO_CHAR(seq_organizers.NEXTVAL, 'FM000');
  END IF;
END;
/

-- Create update triggers for updated_date columns
CREATE OR REPLACE TRIGGER trg_users_update
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
  :NEW.updated_date := SYSDATE;
END;
/

CREATE OR REPLACE TRIGGER trg_events_update
BEFORE UPDATE ON events
FOR EACH ROW
BEGIN
  :NEW.updated_date := SYSDATE;
END;
/

-- Grant permissions for application access
GRANT ALL PRIVILEGES ON events TO system;
GRANT ALL PRIVILEGES ON users TO system;
GRANT ALL PRIVILEGES ON user_roles TO system;
GRANT ALL PRIVILEGES ON user_role_mappings TO system;
GRANT ALL PRIVILEGES ON event_organizers TO system;
GRANT ALL PRIVILEGES ON event_registrations TO system;
GRANT ALL PRIVILEGES ON shop_products TO system;
GRANT ALL PRIVILEGES ON shop_orders TO system;
GRANT ALL PRIVILEGES ON shop_order_items TO system;
GRANT ALL PRIVILEGES ON contact_messages TO system;
GRANT ALL PRIVILEGES ON user_sessions TO system;

GRANT ALL PRIVILEGES ON seq_users TO system;
GRANT ALL PRIVILEGES ON seq_events TO system;
GRANT ALL PRIVILEGES ON seq_registrations TO system;
GRANT ALL PRIVILEGES ON seq_products TO system;
GRANT ALL PRIVILEGES ON seq_orders TO system;
GRANT ALL PRIVILEGES ON seq_messages TO system;
GRANT ALL PRIVILEGES ON seq_organizers TO system;

-- Insert sample events with INR ticket prices (ceiling values)
INSERT ALL
    INTO events (
        event_id, title, description, event_date, event_time, venue, location,
        category, ticket_price, total_tickets, available_tickets, image_url, created_by
    )
    VALUES (
        'EVT_001',
        'Tech Conference 2024',
        'Annual technology conference featuring industry leaders',
        TO_DATE('2024-12-15', 'YYYY-MM-DD'),
        '09:00',
        'Convention Center',
        'Dhaka',
        'Technology',
        CEIL(150.00 * 83.50),
        500,
        450,
        'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Technology%20conference%20banner%2C%20modern%20corporate%20design%2C%20professional%20look&image_size=landscape_16_9',
        'USER_001'
    )
    INTO events (
        event_id, title, description, event_date, event_time, venue, location,
        category, ticket_price, total_tickets, available_tickets, image_url, created_by
    )
    VALUES (
        'EVT_002',
        'Music Festival',
        'Three-day music festival with top artists',
        TO_DATE('2024-12-20', 'YYYY-MM-DD'),
        '18:00',
        'City Stadium',
        'Chittagong',
        'Music',
        CEIL(75.00 * 83.50),
        2000,
        1850,
        'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Music%20festival%20banner%2C%20vibrant%20colors%2C%20musical%20instruments%2C%20crowd%20energy&image_size=landscape_16_9',
        'USER_001'
    )
    INTO events (
        event_id, title, description, event_date, event_time, venue, location,
        category, ticket_price, total_tickets, available_tickets, image_url, created_by
    )
    VALUES (
        'EVT_003',
        'Food Expo',
        'Culinary exhibition with local and international cuisine',
        TO_DATE('2024-12-25', 'YYYY-MM-DD'),
        '11:00',
        'Exhibition Hall',
        'Khulna',
        'Food',
        CEIL(30.00 * 83.50),
        800,
        720,
        'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Food%20exhibition%20banner%2C%20delicious%20food%20displays%2C%20culinary%20arts&image_size=landscape_16_9',
        'USER_001'
    )
SELECT * FROM dual;

-- Create currency conversion function for ceiling calculations
CREATE OR REPLACE FUNCTION calculate_inr_price(
    p_usd_amount IN NUMBER,
    p_exchange_rate IN NUMBER DEFAULT 83.50
) RETURN NUMBER IS
BEGIN
    RETURN CEIL(p_usd_amount * p_exchange_rate);
END;
/

-- Grant execute permission on currency function
GRANT EXECUTE ON calculate_inr_price TO system;

COMMIT;
