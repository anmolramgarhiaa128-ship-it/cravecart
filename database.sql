-- ================================================
-- CraveCart Database - Simple Restaurant Management System
-- ================================================

CREATE DATABASE IF NOT EXISTS cravecart;
USE cravecart;

-- ------------------------------------------------
-- Table: users (customers)
-- ------------------------------------------------
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,   -- stored as plain text (student project only)
  phone VARCHAR(20),
  address VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------
-- Table: admins
-- ------------------------------------------------
CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL    -- stored as plain text (student project only)
);

-- ------------------------------------------------
-- Table: categories
-- ------------------------------------------------
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------
-- Table: foods
-- ------------------------------------------------
CREATE TABLE foods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT,
  name VARCHAR(150) NOT NULL,
  description VARCHAR(500),
  price DECIMAL(10,2) NOT NULL,
  image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- ------------------------------------------------
-- Table: cart (one row per user per food item)
-- ------------------------------------------------
CREATE TABLE cart (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  food_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (food_id) REFERENCES foods(id) ON DELETE CASCADE
);

-- ------------------------------------------------
-- Table: orders
-- ------------------------------------------------
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Pending',   -- Pending, Preparing, Ready, Delivered
  address VARCHAR(255),
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ------------------------------------------------
-- Table: order_items
-- ------------------------------------------------
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  food_id INT,
  food_name VARCHAR(150) NOT NULL,   -- saved separately in case food is deleted later
  price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (food_id) REFERENCES foods(id) ON DELETE SET NULL
);

-- ================================================
-- SAMPLE DATA
-- ================================================

-- Default admin login -> username: admin , password: admin123
INSERT INTO admins (username, password) VALUES ('admin', 'admin123');

-- Sample customer -> email: john@example.com , password: 123456
INSERT INTO users (name, email, password, phone, address) VALUES
('John Doe', 'john@example.com', '123456', '9876543210', '123 Main Street, New Delhi');

-- Categories
INSERT INTO categories (name, image) VALUES
('Pizza', 'pizza.jpg'),
('Burgers', 'burger.jpg'),
('Desserts', 'dessert.jpg'),
('Beverages', 'beverage.jpg'),
('Chinese', 'chinese.jpg');

-- Foods
INSERT INTO foods (category_id, name, description, price, image) VALUES
(1, 'Margherita Pizza', 'Classic pizza topped with fresh tomatoes, mozzarella and basil.', 249.00, 'margherita.jpg'),
(1, 'Farmhouse Pizza', 'Loaded with onion, capsicum, tomato and mushroom.', 299.00, 'farmhouse.jpg'),
(2, 'Classic Cheese Burger', 'Juicy patty with melted cheese, lettuce and tomato.', 149.00, 'cheeseburger.jpg'),
(2, 'Veggie Burger', 'Crispy veggie patty with fresh salad and mayo.', 129.00, 'veggieburger.jpg'),
(3, 'Chocolate Brownie', 'Warm chocolate brownie served with a scoop of ice cream.', 99.00, 'brownie.jpg'),
(3, 'Gulab Jamun', 'Traditional Indian sweet soaked in sugar syrup.', 79.00, 'gulabjamun.jpg'),
(4, 'Cold Coffee', 'Chilled coffee blended with milk and ice cream.', 89.00, 'coldcoffee.jpg'),
(4, 'Fresh Lime Soda', 'Refreshing lime soda, sweet or salted.', 59.00, 'limesoda.jpg'),
(5, 'Veg Noodles', 'Stir fried noodles tossed with fresh vegetables.', 139.00, 'noodles.jpg'),
(5, 'Manchurian', 'Deep fried veg balls tossed in a tangy sauce.', 159.00, 'manchurian.jpg');
