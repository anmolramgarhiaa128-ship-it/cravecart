// ================================================
// cart.js - handles cart.html
// Loads cart items, updates quantity, removes items.
// ================================================

function loadCart() {
  fetch('/api/cart')
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById('cartItems');
      const totalEl = document.getElementById('cartTotal');
      if (!container) return;

      if (!data.success || data.cart.length === 0) {
        container.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Your cart is empty.</td></tr>';
        if (totalEl) totalEl.textContent = 'Rs. 0.00';
        return;
      }

      let html = '';
      let total = 0;

      data.cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        const imgSrc = item.image ? '/public/uploads/' + item.image : '/public/images/no-image.png';

        html += `
          <tr>
            <td>
              <img src="${imgSrc}" class="cart-item-img me-2" onerror="this.src='/public/images/no-image.png'">
              ${item.name}
            </td>
            <td>Rs. ${Number(item.price).toFixed(2)}</td>
            <td>
              <input type="number" min="1" value="${item.quantity}" class="form-control form-control-sm" style="width:80px"
                     onchange="updateQuantity(${item.id}, this.value)">
            </td>
            <td>Rs. ${subtotal.toFixed(2)}</td>
            <td><button class="btn btn-sm btn-danger" onclick="removeCartItem(${item.id})">Remove</button></td>
          </tr>
        `;
      });

      container.innerHTML = html;
      if (totalEl) totalEl.textContent = 'Rs. ' + total.toFixed(2);
    });
}

function updateQuantity(cartId, quantity) {
  fetch('/api/cart/' + cartId, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity: parseInt(quantity) })
  })
    .then(res => res.json())
    .then(() => {
      loadCart();
      updateCartBadge();
    });
}

function removeCartItem(cartId) {
  fetch('/api/cart/' + cartId, { method: 'DELETE' })
    .then(res => res.json())
    .then(() => {
      loadCart();
      updateCartBadge();
    });
}

document.addEventListener('DOMContentLoaded', () => {
  requireLogin();
  loadCart();
});
