// ================================================
// profile.js - handles profile.html
// Loads and updates the logged in customer's profile.
// ================================================

function loadProfile() {
  fetch('/api/profile')
    .then(res => res.json())
    .then(data => {
      if (!data.success) return;

      document.getElementById('name').value = data.user.name || '';
      document.getElementById('email').value = data.user.email || '';
      document.getElementById('phone').value = data.user.phone || '';
      document.getElementById('address').value = data.user.address || '';
    });
}

const profileForm = document.getElementById('profileForm');
if (profileForm) {
  profileForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;

    fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, address })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          showMessage('formMessage', data.message, 'success');
          loadNavbar();
        } else {
          showMessage('formMessage', data.message, 'danger');
        }
      });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  requireLogin();
  loadProfile();
});
