// ================================================
// admin-orders.js - handles pages/admin/orders.html
// View orders and update order status.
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

function loadAdminOrders() {
  fetch('/api/admin/orders')
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById('ordersTableBody');
      if (!container) return;

      if (!data.success || data.orders.length === 0) {
        container.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No orders yet.</td></tr>';
        return;
      }

      let html = '';
      data.orders.forEach(order => {
        const date = new Date(order.created_at).toLocaleString();
        html += `
          <tr>
            <td>#${order.id}</td>
            <td>${order.customer_name}<br><small class="text-muted">${order.customer_email}</small></td>
            <td>${date}</td>
            <td>Rs. ${Number(order.total_amount).toFixed(2)}</td>
            <td><span class="badge ${statusBadgeClass(order.status)}">${order.status}</span></td>
            <td><button class="btn btn-sm btn-outline-secondary" onclick="viewAdminOrderDetails(${order.id})">View / Update</button></td>
          </tr>
        `;
      });
      container.innerHTML = html;
    });
}

function viewAdminOrderDetails(orderId) {
  fetch('/api/admin/orders/' + orderId)
    .then(res => res.json())
    .then(data => {
      if (!data.success) return;

      let html = `
        <p><strong>Order #${data.order.id}</strong></p>
        <p>Customer: ${data.order.customer_name} (${data.order.customer_email})</p>
        <p>Delivery Address: ${data.order.address || '-'}<br>Phone: ${data.order.phone || '-'}</p>
        <hr>
      `;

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
      document.getElementById('statusSelect').value = data.order.status;
      document.getElementById('updateStatusBtn').onclick = function () {
        updateOrderStatus(data.order.id);
      };

      const modal = new bootstrap.Modal(document.getElementById('orderDetailsModal'));
      modal.show();
    });
}

function updateOrderStatus(orderId) {
  const status = document.getElementById('statusSelect').value;

  fetch('/api/admin/orders/' + orderId + '/status', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        bootstrap.Modal.getInstance(document.getElementById('orderDetailsModal')).hide();
        loadAdminOrders();
      } else {
        alert(data.message);
      }
    });
}

document.addEventListener('DOMContentLoaded', loadAdminOrders);
