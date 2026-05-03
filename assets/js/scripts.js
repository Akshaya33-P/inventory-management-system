// API Endpoint
const API_URL = '/inventory/backend/api.php';

// Global variables
let products = [];

// DOM Elements
const productList = document.getElementById('product-list');
const searchInput = document.getElementById('search-input');
const modal = document.getElementById('product-modal');
const productForm = document.getElementById('product-form');
const toast = document.getElementById('toast');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
    fetchStats();
});

// Fetch all products
async function fetchProducts(search = '') {
    try {
        const response = await fetch(`${API_URL}?action=get_products&search=${search}`);
        const data = await response.json();
        
        if (data.error) {
            showToast(data.error);
            return;
        }
        
        products = data;
        renderProducts();
    } catch (error) {
        console.error('Error fetching products:', error);
    }
}

// Fetch stats
async function fetchStats() {
    try {
        const response = await fetch(`${API_URL}?action=get_stats`);
        const data = await response.json();
        
        document.getElementById('stat-total-products').textContent = data.total_products;
        document.getElementById('stat-low-stock').textContent = data.low_stock;
        document.getElementById('stat-total-value').textContent = `$${parseFloat(data.total_value).toLocaleString()}`;
    } catch (error) {
        console.error('Error fetching stats:', error);
    }
}

// Render products table
function renderProducts() {
    productList.innerHTML = '';
    
    if (products.length === 0) {
        productList.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 3rem; color: #888;">No products found</td></tr>';
        return;
    }
    
    products.forEach(product => {
        const tr = document.createElement('tr');
        const isLowStock = parseInt(product.stock_quantity) < 5;
        
        tr.innerHTML = `
            <td>
                <div style="font-weight: 700;">${product.name}</div>
                <div class="sku">${product.sku}</div>
            </td>
            <td>${product.category || '-'}</td>
            <td class="price">$${parseFloat(product.price).toFixed(2)}</td>
            <td>
                <span class="stock-badge ${isLowStock ? 'stock-low' : 'stock-in'}">
                    ${product.stock_quantity} in stock
                </span>
            </td>
            <td>
                <div class="action-btns">
                    <button onclick="editProduct(${product.id})" class="icon-btn" title="Edit">
                        <i data-lucide="edit-3"></i>
                    </button>
                    <button onclick="deleteProduct(${product.id})" class="icon-btn" title="Delete">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </td>
        `;
        productList.appendChild(tr);
    });
    
    // Re-initialize icons
    lucide.createIcons();
}

// Search functionality
searchInput.addEventListener('input', (e) => {
    fetchProducts(e.target.value);
});

// Modal Logic
function openModal(mode, id = null) {
    modal.style.display = 'flex';
    if (mode === 'add') {
        document.getElementById('modal-title').textContent = 'Add New Product';
        document.getElementById('submit-btn').textContent = 'Save Product';
        productForm.reset();
        document.getElementById('product-id').value = '';
    } else {
        document.getElementById('modal-title').textContent = 'Edit Product';
        document.getElementById('submit-btn').textContent = 'Update Product';
        
        const product = products.find(p => p.id == id);
        if (product) {
            document.getElementById('product-id').value = product.id;
            document.getElementById('name').value = product.name;
            document.getElementById('sku').value = product.sku;
            document.getElementById('category').value = product.category;
            document.getElementById('price').value = product.price;
            document.getElementById('stock_quantity').value = product.stock_quantity;
            document.getElementById('description').value = product.description;
        }
    }
}

function closeModal() {
    modal.style.display = 'none';
}

window.onclick = (event) => {
    if (event.target == modal) closeModal();
};

// Form Submission
productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('product-id').value;
    const action = id ? 'update_product' : 'add_product';
    
    const data = {
        id: id,
        name: document.getElementById('name').value,
        sku: document.getElementById('sku').value,
        category: document.getElementById('category').value,
        price: document.getElementById('price').value,
        stock_quantity: document.getElementById('stock_quantity').value,
        description: document.getElementById('description').value
    };
    
    try {
        const response = await fetch(`${API_URL}?action=${action}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast(result.success);
            closeModal();
            fetchProducts();
            fetchStats();
        } else {
            showToast(result.error);
        }
    } catch (error) {
        console.error('Error submitting form:', error);
    }
});

// Edit & Delete
function editProduct(id) {
    openModal('edit', id);
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
        const response = await fetch(`${API_URL}?action=delete_product`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: id })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast(result.success);
            fetchProducts();
            fetchStats();
        } else {
            showToast(result.error);
        }
    } catch (error) {
        console.error('Error deleting product:', error);
    }
}

// Notification system
function showToast(message) {
    toast.textContent = message;
    toast.style.display = 'block';
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}
