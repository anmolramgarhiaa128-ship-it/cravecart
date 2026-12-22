// ================================================
// menu.js - handles menu.html
// Loads categories (filter pills), loads foods (search + filter),
// and adds items to cart.
// ================================================

let selectedCategory = '';

// Load category filter pills
function loadCategories() {
  fetch('/api/categories')
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById('categoryFilters');
      if (!container || !data.success) return;

      let html = `<span class="category-pill active" data-id="" onclick="filterByCategory('', this)">All</span>`;
      data.categories.forEach(cat => {
        html += `<span class="category-pill" data-id="${cat.id}" onclick="filterByCategory('${cat.id}', this)">${cat.name}</span>`;
      });
      container.innerHTML = html;
    });
}

// Load foods based on current search text + selected category
function loadFoods() {
  const search = document.getElementById('searchInput') ? document.getElementById('searchInput').value : '';

  let url = '/api/foods?';
  if (search) url += 'search=' + encodeURIComponent(search) + '&';
  if (selectedCategory) url += 'category=' + encodeURIComponent(selectedCategory);

  fetch(url)
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById('foodList');
      if (!container) return;

      if (!data.success || data.foods.length === 0) {
        container.innerHTML = '<p class="text-center text-muted">No food items found.</p>';
        return;
      }

      let html = '';
      data.foods.forEach(food => {
        const imgSrc = food.image ? '/public/uploads/' + food.image : '/public/images/no-image.png';
        html += `
          <div class="col-md-4 col-lg-3 mb-4">
            <div class="card food-card">
              <img src="${imgSrc}" alt="${food.name}" onerror="this.src='/public/images/no-image.png'">
              <div class="card-body">
                <h5 class="card-title">${food.name}</h5>
                <p class="text-muted small">${food.category_name || 'Uncategorized'}</p>
                <p class="food-price">Rs. ${Number(food.price).toFixed(2)}</p>
                <div class="mt-auto d-flex gap-2">
                  <a href="/food-details?id=${food.id}" class="btn btn-outline-secondary btn-sm w-50">Details</a>
                  <button class="btn btn-cravecart btn-sm w-50" onclick="addToCart(${food.id})">Add to Cart</button>
                </div>
              </div>
            </div>
          </div>
        `;
      });
      container.innerHTML = html;
    });
}

// Change selected category and reload foods
function filterByCategory(categoryId, el) {
  selectedCategory = categoryId;
  document.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  loadFoods();
}

// Add a food item to the cart
function addToCart(foodId) {
  fetch('/api/cart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ food_id: foodId, quantity: 1 })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        updateCartBadge();
        alert('Item added to cart!');
      } else {
        alert(data.message || 'Please login to add items to cart.');
        window.location.href = '/login';
      }
    });
}

document.addEventListener('DOMContentLoaded', () => {
  loadCategories();
  loadFoods();

  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', loadFoods);
  }
});
