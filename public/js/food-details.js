// ================================================
// food-details.js - handles food-details.html
// Reads food id from the URL (?id=) and shows full details.
// ================================================

function getFoodIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

function loadFoodDetails() {
  const foodId = getFoodIdFromUrl();
  if (!foodId) {
    window.location.href = '/menu';
    return;
  }

  fetch('/api/foods/' + foodId)
    .then(res => res.json())
    .then(data => {
      if (!data.success) {
        window.location.href = '/menu';
        return;
      }

      const food = data.food;
      const imgSrc = food.image ? '/public/uploads/' + food.image : '/public/images/no-image.png';

      document.getElementById('foodImage').src = imgSrc;
      document.getElementById('foodImage').onerror = function () { this.src = '/public/images/no-image.png'; };
      document.getElementById('foodName').textContent = food.name;
      document.getElementById('foodCategory').textContent = food.category_name || 'Uncategorized';
      document.getElementById('foodPrice').textContent = 'Rs. ' + Number(food.price).toFixed(2);
      document.getElementById('foodDescription').textContent = food.description || 'No description available.';

      document.getElementById('addToCartBtn').onclick = function () {
        const qty = parseInt(document.getElementById('quantityInput').value) || 1;

        fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ food_id: food.id, quantity: qty })
        })
          .then(res => res.json())
          .then(result => {
            if (result.success) {
              updateCartBadge();
              alert('Item added to cart!');
            } else {
              alert(result.message || 'Please login to add items to cart.');
              window.location.href = '/login';
            }
          });
      };
    });
}

document.addEventListener('DOMContentLoaded', loadFoodDetails);
