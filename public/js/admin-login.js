// ================================================
// admin-login.js - handles pages/admin/login.html
// ================================================

const adminLoginForm = document.getElementById('adminLoginForm');
if (adminLoginForm) {
  adminLoginForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          window.location.href = '/admin/dashboard';
        } else {
          showMessage('formMessage', data.message, 'danger');
        }
      });
  });
}
