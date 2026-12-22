// ================================================
// main.js
// Common script loaded on every customer page.
// Handles navbar login/logout state and cart badge count.
// ================================================

// Check session and update navbar links
function loadNavbar() {
  fetch('/api/session')
    .then(res => res.json())
    .then(data => {
      const authArea = document.getElementById('navAuthArea');
      if (!authArea) return;

      if (data.loggedIn) {
        authArea.innerHTML = `
          <li class="nav-item"><span class="nav-link">Hi, ${data.userName}</span></li>
          <li class="nav-item"><a class="nav-link" href="/profile">Profile</a></li>
          <li class="nav-item"><a class="nav-link" href="/orders">My Orders</a></li>
          <li class="nav-item"><a class="nav-link" href="#" onclick="logoutUser()">Logout</a></li>
        `;
      } else {
        authArea.innerHTML = `
          <li class="nav-item"><a class="nav-link" href="/login">Login</a></li>
          <li class="nav-item"><a class="nav-link" href="/register">Register</a></li>
        `;
      }
    });
}

// Logout the customer
function logoutUser() {
  fetch('/api/logout', { method: 'POST' })
    .then(res => res.json())
    .then(() => {
      window.location.href = '/login';
    });
}

// Update the small cart count badge in the navbar
function updateCartBadge() {
  const badge = document.getElementById('cartCountBadge');
  if (!badge) return;

  fetch('/api/cart')
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        const totalQty = data.cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = totalQty;
        badge.style.display = totalQty > 0 ? 'inline-block' : 'none';
      } else {
        badge.style.display = 'none';
      }
    })
    .catch(() => {
      badge.style.display = 'none';
    });
}

// Redirect to login page if the customer is not logged in.
// Used on pages like cart, checkout, orders, profile.
function requireLogin() {
  fetch('/api/session')
    .then(res => res.json())
    .then(data => {
      if (!data.loggedIn) {
        window.location.href = '/login';
      }
    });
}

// Show a simple bootstrap alert message inside a container element
function showMessage(containerId, message, type) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `<div class="alert alert-${type} mt-2">${message}</div>`;
}

// Run on every page load
document.addEventListener('DOMContentLoaded', () => {
  loadNavbar();
  updateCartBadge();
});
