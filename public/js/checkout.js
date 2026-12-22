// ================================================
// checkout.js - handles checkout.html
// Shows order summary and places the order.
// ================================================

function loadCheckoutSummary() {
  fetch('/api/cart')
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById('checkoutItems');
      const totalEl = document.getElementById('checkoutTotal');
      if (!container) return;

      if (!data.success || data.cart.length === 0) {
        container.innerHTML = '<p class="text-muted">Your cart is empty.</p>';
        document.getElementById('placeOrderBtn').disabled = true;
        return;
      }

      let html = '';
      let total = 0;

      data.cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        html += `
          <div class="d-flex justify-content-between border-bottom py-2">
            <span>${item.name} x ${item.quantity}</span>
            <span>Rs. ${subtotal.toFixed(2)}</span>
          </div>
        `;
      });

      container.innerHTML = html;
      if (totalEl) totalEl.textContent = 'Rs. ' + total.toFixed(2);
    });
}

// Pre-fill address/phone from profile
function prefillProfile() {
  fetch('/api/profile')
    .then(res => res.json())
    .then(data => {
      if (data.success && data.user) {
        if (document.getElementById('address')) document.getElementById('address').value = data.user.address || '';
        if (document.getElementById('phone')) document.getElementById('phone').value = data.user.phone || '';
      }
    });
}

const checkoutForm = document.getElementById('checkoutForm');
if (checkoutForm) {
  checkoutForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const address = document.getElementById('address').value;
    const phone = document.getElementById('phone').value;

    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address, phone })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert('Order placed successfully!');
          window.location.href = '/orders';
        } else {
          showMessage('formMessage', data.message, 'danger');
        }
      });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  requireLogin();
  loadCheckoutSummary();
  prefillProfile();
});
