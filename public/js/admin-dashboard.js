// ================================================
// admin-dashboard.js - handles pages/admin/dashboard.html
// ================================================

function loadDashboardStats() {
  fetch('/api/admin/dashboard-stats')
    .then(res => res.json())
    .then(data => {
      if (!data.success) return;

      document.getElementById('totalUsers').textContent = data.stats.totalUsers;
      document.getElementById('totalCategories').textContent = data.stats.totalCategories;
      document.getElementById('totalFoods').textContent = data.stats.totalFoods;
      document.getElementById('totalOrders').textContent = data.stats.totalOrders;
    });
}

document.addEventListener('DOMContentLoaded', loadDashboardStats);
