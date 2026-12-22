# CraveCart - Restaurant Management System

A simple, beginner-friendly Restaurant Management System built as a college assignment.
CraveCart lets customers browse a food menu, add items to a cart, place orders and track
their order history. Admins can manage categories, food items and orders through a simple
admin panel.

## Technology Stack

- Node.js
- Express.js
- MySQL (via `mysql2`)
- Express Session (session-based authentication)
- Plain HTML + Bootstrap 5 + CSS + JavaScript (no template engine)

No MVC architecture, no route files, no controllers, no models, no JWT, no bcrypt.
All backend logic lives in a single [app.js](app.js) file, as required for this assignment.

## Project Structure

```
CraveCart/
├── app.js                 <- all backend/route code
├── package.json
├── database.sql            <- database schema + sample data
├── config/
│   └── db.js                <- MySQL connection pool only
├── public/
│   ├── css/style.css
│   ├── js/                  <- one JS file per page
│   ├── images/               <- placeholder image
│   └── uploads/               <- uploaded food images go here
└── pages/
    ├── index.html, login.html, register.html, menu.html,
    │   food-details.html, cart.html, checkout.html, orders.html, profile.html
    └── admin/
        ├── login.html, dashboard.html, categories.html, foods.html, orders.html
```

## Setup Instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Create the database

Open MySQL and run the provided SQL file:

```bash
mysql -u root -p < database.sql
```

This creates the `cravecart` database with all tables and some sample data
(categories, food items, one sample customer, and one admin account).

### 3. Configure the database connection

Open [config/db.js](config/db.js) and update the `password` field with your
MySQL root password (leave it as `''` if your MySQL root user has no password).

### 4. Start the server

```bash
npm start
```

The website will be available at: **http://localhost:3000**

## Default Login Credentials

**Customer account** (from sample data):
- Email: `john@example.com`
- Password: `123456`

Or register a new account at `/register`.

**Admin account:**
- URL: `http://localhost:3000/admin/login`
- Username: `admin`
- Password: `admin123`

## Features

### Customer
- Register / Login / Logout (session based)
- View menu, search food, filter by category
- View food details
- Add to cart, update quantity, remove item
- Checkout and place an order
- View order history and order details
- Update profile

### Admin
- Dashboard with total users, categories, foods and orders
- Category management (add / edit / delete / view)
- Food management (add / edit / delete, image upload, set price/category/description)
- Order management (view orders, view order details, update order status:
  Pending -> Preparing -> Ready -> Delivered)

## Notes

- Passwords are stored as **plain text** in the database. This is intentional,
  for learning purposes only, and should never be done in a real production project.
- All pages are plain `.html` files served directly by Express. Dynamic data
  (menu items, cart, orders, etc.) is loaded in the browser using `fetch()`
  calls to JSON API endpoints, all defined inside `app.js`.
- Food image upload does **not** use any extra library (no multer). The browser
  reads the chosen file as a base64 data URL (using `FileReader`) and sends it
  as plain JSON text to the server, which decodes it with Node's built-in `fs`
  module and saves it into `public/uploads` (see `saveBase64Image()` in `app.js`).
