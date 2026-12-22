// ================================================
// admin-foods.js - handles pages/admin/foods.html
// Add / Edit / Delete food items, including image upload.
//
// Images are uploaded without any extra library: the browser reads the
// chosen file as a base64 data URL (FileReader) and sends it as plain
// JSON text. The server (app.js) decodes it and saves it as a file.
// ================================================

let editingFoodId = null;

// Convert a chosen file into a base64 data URL
function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Load categories into the <select> dropdown inside the modal
function loadCategoryOptions(selectedId) {
  fetch('/api/categories')
    .then(res => res.json())
    .then(data => {
      const select = document.getElementById('foodCategory');
      if (!select || !data.success) return;

      let html = '<option value="">-- Select Category --</option>';
      data.categories.forEach(cat => {
        const selected = (selectedId && selectedId == cat.id) ? 'selected' : '';
        html += `<option value="${cat.id}" ${selected}>${cat.name}</option>`;
      });
      select.innerHTML = html;
    });
}

function loadFoodsTable() {
  fetch('/api/foods')
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById('foodsTableBody');
      if (!container) return;

      if (!data.success || data.foods.length === 0) {
        container.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No food items yet.</td></tr>';
        return;
      }

      let html = '';
      data.foods.forEach(food => {
        const imgSrc = food.image ? '/public/uploads/' + food.image : '/public/images/no-image.png';
        html += `
          <tr>
            <td><img src="${imgSrc}" class="cart-item-img" onerror="this.src='/public/images/no-image.png'"></td>
            <td>${food.name}</td>
            <td>${food.category_name || '-'}</td>
            <td>Rs. ${Number(food.price).toFixed(2)}</td>
            <td>${food.description ? food.description.substring(0, 40) : '-'}</td>
            <td>
              <button class="btn btn-sm btn-outline-primary me-1" onclick='openEditFood(${JSON.stringify(food)})'>Edit</button>
              <button class="btn btn-sm btn-danger" onclick="deleteFood(${food.id})">Delete</button>
            </td>
          </tr>
        `;
      });
      container.innerHTML = html;
    });
}

function openAddFood() {
  editingFoodId = null;
  document.getElementById('foodModalTitle').textContent = 'Add Food Item';
  document.getElementById('foodName').value = '';
  document.getElementById('foodDescription').value = '';
  document.getElementById('foodPrice').value = '';
  document.getElementById('foodImageFile').value = '';
  loadCategoryOptions(null);
  const modal = new bootstrap.Modal(document.getElementById('foodModal'));
  modal.show();
}

function openEditFood(food) {
  editingFoodId = food.id;
  document.getElementById('foodModalTitle').textContent = 'Edit Food Item';
  document.getElementById('foodName').value = food.name;
  document.getElementById('foodDescription').value = food.description || '';
  document.getElementById('foodPrice').value = food.price;
  document.getElementById('foodImageFile').value = '';
  loadCategoryOptions(food.category_id);
  const modal = new bootstrap.Modal(document.getElementById('foodModal'));
  modal.show();
}

// Save food (add or edit) - sends plain JSON, image included as base64 text
async function saveFood() {
  const name = document.getElementById('foodName').value;
  const price = document.getElementById('foodPrice').value;

  if (!name || !price) {
    alert('Name and price are required.');
    return;
  }

  const payload = {
    name: name,
    description: document.getElementById('foodDescription').value,
    price: price,
    category_id: document.getElementById('foodCategory').value
  };

  const fileInput = document.getElementById('foodImageFile');
  if (fileInput.files[0]) {
    payload.image = await readFileAsBase64(fileInput.files[0]);
  }

  const url = editingFoodId ? '/api/admin/foods/' + editingFoodId : '/api/admin/foods';
  const method = editingFoodId ? 'PUT' : 'POST';

  fetch(url, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        bootstrap.Modal.getInstance(document.getElementById('foodModal')).hide();
        loadFoodsTable();
      } else {
        alert(data.message);
      }
    });
}

function deleteFood(id) {
  if (!confirm('Are you sure you want to delete this food item?')) return;

  fetch('/api/admin/foods/' + id, { method: 'DELETE' })
    .then(res => res.json())
    .then(() => loadFoodsTable());
}

document.addEventListener('DOMContentLoaded', loadFoodsTable);
