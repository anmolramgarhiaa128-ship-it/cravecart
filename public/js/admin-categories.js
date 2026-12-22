// ================================================
// admin-categories.js - handles pages/admin/categories.html
// Add / Edit / Delete / View categories.
// ================================================

let editingCategoryId = null;

function loadCategoriesTable() {
  fetch('/api/categories')
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById('categoriesTableBody');
      if (!container) return;

      if (!data.success || data.categories.length === 0) {
        container.innerHTML = '<tr><td colspan="4" class="text-center text-muted">No categories yet.</td></tr>';
        return;
      }

      let html = '';
      data.categories.forEach(cat => {
        html += `
          <tr>
            <td>${cat.id}</td>
            <td>${cat.name}</td>
            <td>${cat.image || '-'}</td>
            <td>
              <button class="btn btn-sm btn-outline-primary me-1" onclick='openEditCategory(${JSON.stringify(cat)})'>Edit</button>
              <button class="btn btn-sm btn-danger" onclick="deleteCategory(${cat.id})">Delete</button>
            </td>
          </tr>
        `;
      });
      container.innerHTML = html;
    });
}

// Open modal for adding a new category
function openAddCategory() {
  editingCategoryId = null;
  document.getElementById('categoryModalTitle').textContent = 'Add Category';
  document.getElementById('categoryName').value = '';
  document.getElementById('categoryImage').value = '';
  const modal = new bootstrap.Modal(document.getElementById('categoryModal'));
  modal.show();
}

// Open modal pre-filled for editing
function openEditCategory(cat) {
  editingCategoryId = cat.id;
  document.getElementById('categoryModalTitle').textContent = 'Edit Category';
  document.getElementById('categoryName').value = cat.name;
  document.getElementById('categoryImage').value = cat.image || '';
  const modal = new bootstrap.Modal(document.getElementById('categoryModal'));
  modal.show();
}

// Save category (add or edit depending on editingCategoryId)
function saveCategory() {
  const name = document.getElementById('categoryName').value;
  const image = document.getElementById('categoryImage').value;

  if (!name) {
    alert('Category name is required.');
    return;
  }

  const url = editingCategoryId ? '/api/admin/categories/' + editingCategoryId : '/api/admin/categories';
  const method = editingCategoryId ? 'PUT' : 'POST';

  fetch(url, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, image })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        bootstrap.Modal.getInstance(document.getElementById('categoryModal')).hide();
        loadCategoriesTable();
      } else {
        alert(data.message);
      }
    });
}

function deleteCategory(id) {
  if (!confirm('Are you sure you want to delete this category?')) return;

  fetch('/api/admin/categories/' + id, { method: 'DELETE' })
    .then(res => res.json())
    .then(() => loadCategoriesTable());
}

document.addEventListener('DOMContentLoaded', loadCategoriesTable);
