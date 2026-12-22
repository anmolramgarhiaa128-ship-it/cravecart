// ================================================
// admin-common.js
// Loaded on every admin page (except admin login page).
// Handles admin session check and logout.
// ================================================

// Redirect to admin login if not logged in as admin
function requireAdminLogin() {
  fetch('/api/admin/session')
    .then(res => res.json())
    .then(data => {
      if (!data.loggedIn) {
        window.location.href = '/admin/login';
      } else {
        const nameEl = document.getElementById('adminUsername');
        if (nameEl) nameEl.textContent = data.adminUsername;
      }
    });
}

// Logout admin
function adminLogout() {
  fetch('/api/admin/logout', { method: 'POST' })
    .then(res => res.json())
    .then(() => {
      window.location.href = '/admin/login';
    });
}

document.addEventListener('DOMContentLoaded', requireAdminLogin);
