// ================================================================
// CraveCart - app.js
// This single file contains ALL backend logic for the project:
// server setup, session config, page routes, and API routes.
// (No MVC, no controllers, no separate route files - kept simple
// for a college assignment.)
// ================================================================

const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
const db = require('./config/db'); // MySQL connection pool

const app = express();
const PORT = 3000;

// ----------------------------------------------------------------
// Middleware
// ----------------------------------------------------------------
app.use(express.json({ limit: '10mb' }));         // read JSON from request body (higher limit for food images)
app.use(express.urlencoded({ extended: true }));  // read form data

// Serve static files (css, js, images, uploaded food images)
app.use('/public', express.static(path.join(__dirname, 'public')));

// Serve the plain HTML pages folder as static too (so CSS/JS inside
// pages/admin can use relative paths if needed)
app.use(express.static(path.join(__dirname, 'pages')));

// Configure express-session (session based authentication)
app.use(session({
  secret: 'cravecart_secret_key',   // simple secret key for student project
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));

// ----------------------------------------------------------------
// Simple image upload helper (no multer / no extra library needed)
// The browser reads the chosen image as a base64 data URL and sends
// it as plain JSON text. This function decodes it and saves it as a
// real file inside public/uploads using Node's built-in "fs" module.
// ----------------------------------------------------------------
function saveBase64Image(base64Image) {
  if (!base64Image) return null;

  // Expected format: "data:image/png;base64,iVBORw0KGgo..."
  const matches = base64Image.match(/^data:image\/(\w+);base64,(.+)$/);
  if (!matches) return null;

  const extension = matches[1] === 'jpeg' ? 'jpg' : matches[1];
  const imageData = matches[2];
  const filename = Date.now() + '.' + extension;

  fs.writeFileSync(path.join(__dirname, 'public/uploads', filename), imageData, 'base64');
  return filename;
}

// ----------------------------------------------------------------
// Simple auth-check middleware functions
// ----------------------------------------------------------------
function isLoggedIn(req, res, next) {
  if (req.session && req.session.userId) {
    next();
  } else {
    res.status(401).json({ success: false, message: 'Please login first.' });
  }
}

function isAdmin(req, res, next) {
  if (req.session && req.session.adminId) {
    next();
  } else {
    res.status(401).json({ success: false, message: 'Admin login required.' });
  }
}

// ================================================================
// PAGE ROUTES (serve plain HTML files)
// ================================================================
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/register.html'));
});

app.get('/menu', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/menu.html'));
});

app.get('/food-details', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/food-details.html'));
});

app.get('/cart', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/cart.html'));
});

app.get('/checkout', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/checkout.html'));
});

app.get('/orders', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/orders.html'));
});

app.get('/profile', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/profile.html'));
});

// ---- Admin pages ----
app.get('/admin', (req, res) => {
  res.redirect('/admin/login');
});

app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/login.html'));
});

app.get('/admin/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/dashboard.html'));
});

app.get('/admin/categories', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/categories.html'));
});

app.get('/admin/foods', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/foods.html'));
});

app.get('/admin/orders', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages/admin/orders.html'));
});


// ================================================================
// CUSTOMER AUTH API (Register / Login / Logout / Session)
// ================================================================

// Register a new customer
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
    }

    // Check if email already used
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    // Insert new user (password stored as plain text - student project only)
    await db.query(
      'INSERT INTO users (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)',
      [name, email, password, phone || null, address || null]
    );

    res.json({ success: true, message: 'Registration successful. Please login.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
});

// Login customer
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const [rows] = await db.query('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);

    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = rows[0];

    // Save user info in session
    req.session.userId = user.id;
    req.session.userName = user.name;

    res.json({ success: true, message: 'Login successful.', user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

// Logout customer
app.post('/api/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true, message: 'Logged out successfully.' });
  });
});

// Get current logged in customer session info
app.get('/api/session', (req, res) => {
  if (req.session && req.session.userId) {
    res.json({ loggedIn: true, userId: req.session.userId, userName: req.session.userName });
  } else {
    res.json({ loggedIn: false });
  }
});


// ================================================================
// CATEGORY API (public read, admin write)
// ================================================================

// Get all categories
app.get('/api/categories', async (req, res) => {
  try {
    const [categories] = await db.query('SELECT * FROM categories ORDER BY name ASC');
    res.json({ success: true, categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching categories.' });
  }
});

// Add category (admin)
app.post('/api/admin/categories', isAdmin, async (req, res) => {
  try {
    const { name, image } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Category name is required.' });

    await db.query('INSERT INTO categories (name, image) VALUES (?, ?)', [name, image || null]);
    res.json({ success: true, message: 'Category added successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error adding category.' });
  }
});

// Update category (admin)
app.put('/api/admin/categories/:id', isAdmin, async (req, res) => {
  try {
    const { name, image } = req.body;
    await db.query('UPDATE categories SET name = ?, image = ? WHERE id = ?', [name, image || null, req.params.id]);
    res.json({ success: true, message: 'Category updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error updating category.' });
  }
});

// Delete category (admin)
app.delete('/api/admin/categories/:id', isAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Category deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error deleting category.' });
  }
});


// ================================================================
// FOOD API (public read with search/filter, admin write with image upload)
// ================================================================

// Get all foods - supports ?search=text and ?category=id
app.get('/api/foods', async (req, res) => {
  try {
    const { search, category } = req.query;

    let sql = `SELECT foods.*, categories.name AS category_name
               FROM foods LEFT JOIN categories ON foods.category_id = categories.id
               WHERE 1 = 1`;
    const params = [];

    if (search) {
      sql += ' AND foods.name LIKE ?';
      params.push('%' + search + '%');
    }

    if (category) {
      sql += ' AND foods.category_id = ?';
      params.push(category);
    }

    sql += ' ORDER BY foods.created_at DESC';

    const [foods] = await db.query(sql, params);
    res.json({ success: true, foods });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching foods.' });
  }
});

// Get single food details
app.get('/api/foods/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT foods.*, categories.name AS category_name
       FROM foods LEFT JOIN categories ON foods.category_id = categories.id
       WHERE foods.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Food item not found.' });
    }

    res.json({ success: true, food: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching food details.' });
  }
});

// Add food with image upload (admin)
app.post('/api/admin/foods', isAdmin, async (req, res) => {
  try {
    const { name, description, price, category_id, image } = req.body;

    if (!name || !price) {
      return res.status(400).json({ success: false, message: 'Name and price are required.' });
    }

    const imageFilename = saveBase64Image(image);

    await db.query(
      'INSERT INTO foods (category_id, name, description, price, image) VALUES (?, ?, ?, ?, ?)',
      [category_id || null, name, description || null, price, imageFilename]
    );

    res.json({ success: true, message: 'Food item added successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error adding food item.' });
  }
});

// Update food (admin) - image optional, keeps old image if not replaced
app.put('/api/admin/foods/:id', isAdmin, async (req, res) => {
  try {
    const { name, description, price, category_id, image } = req.body;

    if (image) {
      // New image sent - save it and update the image column too
      const imageFilename = saveBase64Image(image);
      await db.query(
        'UPDATE foods SET name = ?, description = ?, price = ?, category_id = ?, image = ? WHERE id = ?',
        [name, description || null, price, category_id || null, imageFilename, req.params.id]
      );
    } else {
      // Keep existing image
      await db.query(
        'UPDATE foods SET name = ?, description = ?, price = ?, category_id = ? WHERE id = ?',
        [name, description || null, price, category_id || null, req.params.id]
      );
    }

    res.json({ success: true, message: 'Food item updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error updating food item.' });
  }
});

// Delete food (admin)
app.delete('/api/admin/foods/:id', isAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM foods WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Food item deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error deleting food item.' });
  }
});


// ================================================================
// CART API (logged in customers only)
// ================================================================

// Get cart items for the logged in user
app.get('/api/cart', isLoggedIn, async (req, res) => {
  try {
    const [items] = await db.query(
      `SELECT cart.id, cart.quantity, foods.id AS food_id, foods.name, foods.price, foods.image
       FROM cart JOIN foods ON cart.food_id = foods.id
       WHERE cart.user_id = ?`,
      [req.session.userId]
    );
    res.json({ success: true, cart: items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching cart.' });
  }
});

// Add item to cart (or increase quantity if it already exists)
app.post('/api/cart', isLoggedIn, async (req, res) => {
  try {
    const { food_id, quantity } = req.body;
    const qty = quantity || 1;

    const [existing] = await db.query(
      'SELECT * FROM cart WHERE user_id = ? AND food_id = ?',
      [req.session.userId, food_id]
    );

    if (existing.length > 0) {
      await db.query(
        'UPDATE cart SET quantity = quantity + ? WHERE id = ?',
        [qty, existing[0].id]
      );
    } else {
      await db.query(
        'INSERT INTO cart (user_id, food_id, quantity) VALUES (?, ?, ?)',
        [req.session.userId, food_id, qty]
      );
    }

    res.json({ success: true, message: 'Item added to cart.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error adding to cart.' });
  }
});

// Update cart item quantity
app.put('/api/cart/:id', isLoggedIn, async (req, res) => {
  try {
    const { quantity } = req.body;

    if (quantity < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1.' });
    }

    await db.query(
      'UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?',
      [quantity, req.params.id, req.session.userId]
    );

    res.json({ success: true, message: 'Cart updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error updating cart.' });
  }
});

// Remove item from cart
app.delete('/api/cart/:id', isLoggedIn, async (req, res) => {
  try {
    await db.query('DELETE FROM cart WHERE id = ? AND user_id = ?', [req.params.id, req.session.userId]);
    res.json({ success: true, message: 'Item removed from cart.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error removing cart item.' });
  }
});


// ================================================================
// ORDER API (place order, view order history - customer)
// ================================================================

// Place a new order (checkout) - moves cart items into orders/order_items
app.post('/api/orders', isLoggedIn, async (req, res) => {
  try {
    const { address, phone } = req.body;
    const userId = req.session.userId;

    // Get current cart items
    const [cartItems] = await db.query(
      `SELECT cart.quantity, foods.id AS food_id, foods.name, foods.price
       FROM cart JOIN foods ON cart.food_id = foods.id
       WHERE cart.user_id = ?`,
      [userId]
    );

    if (cartItems.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty.' });
    }

    // Calculate total amount
    let totalAmount = 0;
    cartItems.forEach(item => {
      totalAmount += item.price * item.quantity;
    });

    // Create the order
    const [orderResult] = await db.query(
      'INSERT INTO orders (user_id, total_amount, status, address, phone) VALUES (?, ?, ?, ?, ?)',
      [userId, totalAmount, 'Pending', address || null, phone || null]
    );
    const orderId = orderResult.insertId;

    // Insert each cart item into order_items
    for (const item of cartItems) {
      await db.query(
        'INSERT INTO order_items (order_id, food_id, food_name, price, quantity) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.food_id, item.name, item.price, item.quantity]
      );
    }

    // Empty the cart after placing the order
    await db.query('DELETE FROM cart WHERE user_id = ?', [userId]);

    res.json({ success: true, message: 'Order placed successfully.', orderId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error placing order.' });
  }
});

// Get order history for logged in user
app.get('/api/orders', isLoggedIn, async (req, res) => {
  try {
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.session.userId]
    );
    res.json({ success: true, orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching orders.' });
  }
});

// Get single order details (with items) - customer must own the order
app.get('/api/orders/:id', isLoggedIn, async (req, res) => {
  try {
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [req.params.id, req.session.userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const [items] = await db.query('SELECT * FROM order_items WHERE order_id = ?', [req.params.id]);

    res.json({ success: true, order: orders[0], items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching order details.' });
  }
});


// ================================================================
// PROFILE API (view / update logged in customer's own profile)
// ================================================================

app.get('/api/profile', isLoggedIn, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name, email, phone, address FROM users WHERE id = ?', [req.session.userId]);
    res.json({ success: true, user: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching profile.' });
  }
});

app.put('/api/profile', isLoggedIn, async (req, res) => {
  try {
    const { name, phone, address } = req.body;

    await db.query(
      'UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ?',
      [name, phone || null, address || null, req.session.userId]
    );

    req.session.userName = name;

    res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error updating profile.' });
  }
});


// ================================================================
// ADMIN AUTH API
// ================================================================

app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const [rows] = await db.query('SELECT * FROM admins WHERE username = ? AND password = ?', [username, password]);

    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid admin username or password.' });
    }

    req.session.adminId = rows[0].id;
    req.session.adminUsername = rows[0].username;

    res.json({ success: true, message: 'Admin login successful.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error during admin login.' });
  }
});

app.post('/api/admin/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true, message: 'Admin logged out successfully.' });
  });
});

app.get('/api/admin/session', (req, res) => {
  if (req.session && req.session.adminId) {
    res.json({ loggedIn: true, adminUsername: req.session.adminUsername });
  } else {
    res.json({ loggedIn: false });
  }
});


// ================================================================
// ADMIN DASHBOARD API (simple counts)
// ================================================================

app.get('/api/admin/dashboard-stats', isAdmin, async (req, res) => {
  try {
    const [[{ totalUsers }]] = await db.query('SELECT COUNT(*) AS totalUsers FROM users');
    const [[{ totalCategories }]] = await db.query('SELECT COUNT(*) AS totalCategories FROM categories');
    const [[{ totalFoods }]] = await db.query('SELECT COUNT(*) AS totalFoods FROM foods');
    const [[{ totalOrders }]] = await db.query('SELECT COUNT(*) AS totalOrders FROM orders');

    res.json({
      success: true,
      stats: { totalUsers, totalCategories, totalFoods, totalOrders }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching dashboard stats.' });
  }
});


// ================================================================
// ADMIN ORDER MANAGEMENT API
// ================================================================

// Get all orders (with customer name)
app.get('/api/admin/orders', isAdmin, async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT orders.*, users.name AS customer_name, users.email AS customer_email
       FROM orders JOIN users ON orders.user_id = users.id
       ORDER BY orders.created_at DESC`
    );
    res.json({ success: true, orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching orders.' });
  }
});

// Get single order details (admin)
app.get('/api/admin/orders/:id', isAdmin, async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT orders.*, users.name AS customer_name, users.email AS customer_email
       FROM orders JOIN users ON orders.user_id = users.id
       WHERE orders.id = ?`,
      [req.params.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const [items] = await db.query('SELECT * FROM order_items WHERE order_id = ?', [req.params.id]);

    res.json({ success: true, order: orders[0], items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching order details.' });
  }
});

// Update order status (admin)
app.put('/api/admin/orders/:id/status', isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Preparing', 'Ready', 'Delivered'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Order status updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error updating order status.' });
  }
});


// ================================================================
// START SERVER
// ================================================================
app.listen(PORT, () => {
  console.log(`CraveCart server running at http://localhost:${PORT}`);
});
