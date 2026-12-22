// ================================================
// orders.js - handles orders.html (customer order history)
// ================================================

function statusBadgeClass(status) {
  switch (status) {
    case 'Pending': return 'badge-pending';
    case 'Preparing': return 'badge-preparing';
    case 'Ready': return 'badge-ready';
    case 'Delivered': return 'badge-delivered';
    default: return 'badge-secondary';
  }
}

function loadOrders() {
  fetch('/api/orders')
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById('ordersTableBody');
      if (!container) return;

      if (!data.success || data.orders.length === 0) {
        container.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No orders yet.</td></tr>';
        return;
      }

      let html = '';
      data.orders.forEach(order => {
        const date = new Date(order.created_at).toLocaleString();
        html += `
          <tr>
            <td>#${order.id}</td>
            <td>${date}</td>
            <td>Rs. ${Number(order.total_amount).toFixed(2)}</td>
            <td><span class="badge ${statusBadgeClass(order.status)}">${order.status}</span></td>
            <td><button class="btn btn-sm btn-outline-secondary" onclick="viewOrderDetails(${order.id})">View</button></td>
          </tr>
        `;
      });
      container.innerHTML = html;
    });
}

function viewOrderDetails(orderId) {
  fetch('/api/orders/' + orderId)
    .then(res => res.json())
    .then(data => {
      if (!data.success) return;

      let html = `<p><strong>Order #${data.order.id}</strong> - Status: <span class="badge ${statusBadgeClass(data.order.status)}">${data.order.status}</span></p>`;
      html += `<p>Delivery Address: ${data.order.address || '-'}<br>Phone: ${data.order.phone || '-'}</p><hr>`;

      data.items.forEach(item => {
        html += `
          <div class="d-flex justify-content-between border-bottom py-1">
            <span>${item.food_name} x ${item.quantity}</span>
            <span>Rs. ${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        `;
      });

      html += `<div class="d-flex justify-content-between pt-2"><strong>Total</strong><strong>Rs. ${Number(data.order.total_amount).toFixed(2)}</strong></div>`;

      document.getElementById('orderDetailsBody').innerHTML = html;
      const modal = new bootstrap.Modal(document.getElementById('orderDetailsModal'));
      modal.show();
    });
}

document.addEventListener('DOMContentLoaded', () => {
  requireLogin();
  loadOrders();
});
