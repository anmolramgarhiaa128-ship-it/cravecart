// ================================================
// auth.js - handles register.html and login.html forms
// ================================================

// Handle registration form submit
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;

    fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, phone, address })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          showMessage('formMessage', data.message, 'success');
          setTimeout(() => window.location.href = '/login', 1200);
        } else {
          showMessage('formMessage', data.message, 'danger');
        }
      });
  });
}

// Handle login form submit
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          window.location.href = '/menu';
        } else {
          showMessage('formMessage', data.message, 'danger');
        }
      });
  });
}
