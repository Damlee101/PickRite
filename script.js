// Prevent page from refreshing


// Global variables
let products = [];
let cart = [];
let currentProduct = null;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function () {
    fetchProducts();
    updateCartUI();

    // Setup event listeners
    document.getElementById('shippingAddressCheck').addEventListener('change', function () {
        const shippingAddress = document.getElementById('shippingAddress');
        shippingAddress.style.display = this.checked ? 'none' : 'block';
    });

    // Price range slider
    const priceRange = document.getElementById('priceRange');
    const priceRangeValue = document.getElementById('priceRangeValue');

    priceRange.addEventListener('input', function () {
        priceRangeValue.textContent = '$' + this.value;
    });
});

// Fetch products from API
async function fetchProducts() {
    try {
        const response = await fetch('https://fakestoreapi.com/products');
        products = await response.json();
        displayFeaturedProducts();
        displayShopProducts();
    } catch (error) {
        console.error('Error fetching products:', error);
    }
}

// Display featured products on landing page
function displayFeaturedProducts() {
    const featuredContainer = document.getElementById('featuredProducts');
    featuredContainer.innerHTML = '';

    // Get first 8 products as featured
    const featuredProducts = products.slice(0, 8);

    featuredProducts.forEach(product => {
        const col = document.createElement('div');
        col.className = 'col-md-3 col-6';

        col.innerHTML = `
                    <div class="card h-100">
                        <img src="${product.image}" class="card-img-top product-img" alt="${product.title}">
                        <div class="card-body">
                            <h6 class="card-title">${product.title.substring(0, 40)}...</h6>
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="text-primary fw-bold">$${product.price}</span>
                                <span class="badge bg-warning text-dark">${product.rating.rate} <i class="fas fa-star"></i></span>
                            </div>
                        </div>
                        <div class="card-footer bg-white">
                            <button class="btn btn-outline-primary btn-sm w-100" onclick="viewProduct(${product.id})">View Details</button>
                        </div>
                    </div>
                `;

        featuredContainer.appendChild(col);
    });
}

// Display products on shop page
function displayShopProducts() {
    const shopContainer = document.getElementById('shopProducts');
    shopContainer.innerHTML = '';

    products.forEach(product => {
        const col = document.createElement('div');
        col.className = 'col-md-4 col-6';

        col.innerHTML = `
                    <div class="card h-100">
                        <img src="${product.image}" class="card-img-top product-img" alt="${product.title}">
                        <div class="card-body">
                            <h6 class="card-title">${product.title.substring(0, 40)}...</h6>
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="text-primary fw-bold">$${product.price}</span>
                                <span class="badge bg-warning text-dark">${product.rating.rate} <i class="fas fa-star"></i></span>
                            </div>
                        </div>
                        <div class="card-footer bg-white">
                            <button class="btn btn-outline-primary btn-sm w-100" onclick="viewProduct(${product.id})">View Details</button>
                        </div>
                    </div>
                `;

        shopContainer.appendChild(col);
    });

    document.getElementById('productCount').textContent = products.length + ' products';
}

// View individual product
function viewProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    currentProduct = product;

    // Update product page content
    document.getElementById('productTitle').textContent = product.title;
    document.getElementById('productPrice').textContent = `$${product.price}`;
    document.getElementById('productOldPrice').textContent = `$${(product.price * 1.2).toFixed(2)}`;
    document.getElementById('productRating').textContent = product.rating.rate;
    document.getElementById('productDescription').textContent = product.description;
    document.getElementById('productCategory').textContent = product.category;
    document.getElementById('productCategoryDetail').textContent = product.category;

    // Set main image
    const mainImg = document.getElementById('mainProductImage');
    mainImg.src = product.image;
    mainImg.alt = product.title;

    // Create thumbnails (using the same image multiple times as placeholder)
    const thumbnailsContainer = document.getElementById('productThumbnails');
    thumbnailsContainer.innerHTML = '';

    for (let i = 0; i < 4; i++) {
        const col = document.createElement('div');
        col.className = 'col-3';

        col.innerHTML = `
                    <img src="${product.image}" class="img-fluid thumbnail" alt="Thumbnail ${i + 1}" 
                         style="cursor: pointer; height: 80px; object-fit: contain;" 
                         onclick="document.getElementById('mainProductImage').src='${product.image}'">
                `;

        thumbnailsContainer.appendChild(col);
    }

    showPage('product');
}

// Show specific page
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page-section').forEach(page => {
        page.classList.remove('active-page');
    });

    // Show requested page
    document.getElementById(pageId).classList.add('active-page');

    // If cart page is requested, update cart UI
    if (pageId === 'cart') {
        updateCartUI();
    }

    // If checkout page is requested, update checkout UI
    if (pageId === 'checkout') {
        updateCheckoutUI();
    }

    // Scroll to top
    window.scrollTo(0, 0);
}

// Quantity controls
function increaseQuantity() {
    const quantityInput = document.getElementById('productQuantity');
    quantityInput.value = parseInt(quantityInput.value) + 1;
}

function decreaseQuantity() {
    const quantityInput = document.getElementById('productQuantity');
    if (parseInt(quantityInput.value) > 1) {
        quantityInput.value = parseInt(quantityInput.value) - 1;
    }
}

// Add to cart
function addToCart() {
    if (!currentProduct) return;

    const quantity = parseInt(document.getElementById('productQuantity').value);
    const existingItem = cart.find(item => item.product.id === currentProduct.id);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            product: currentProduct,
            quantity: quantity
        });
    }

    updateCartUI();

    // Show confirmation
    alert(`${quantity} ${currentProduct.title.substring(0, 20)}... added to cart!`);
}

// Update cart UI
function updateCartUI() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    const emptyCartMessage = document.getElementById('emptyCartMessage');
    const checkoutBtn = document.getElementById('checkoutBtn');

    // Update cart count
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;

    // If cart is empty
    if (cart.length === 0) {
        emptyCartMessage.style.display = 'block';
        checkoutBtn.disabled = true;
        updateCartTotals();
        return;
    }

    emptyCartMessage.style.display = 'none';
    checkoutBtn.disabled = false;

    // Clear container
    cartItemsContainer.innerHTML = '';

    // Add cart items
    cart.forEach((item, index) => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item d-flex';

        cartItem.innerHTML = `
                    <div class="flex-shrink-0">
                        <img src="${item.product.image}" alt="${item.product.title}" style="width: 80px; height: 80px; object-fit: contain;">
                    </div>
                    <div class="flex-grow-1 ms-3">
                        <h6>${item.product.title.substring(0, 50)}...</h6>
                        <div class="d-flex justify-content-between">
                            <div>
                                <span class="text-primary fw-bold">$${item.product.price}</span>
                                <div class="quantity-controls d-flex mt-2">
                                    <button class="btn btn-outline-secondary quantity-btn" onclick="updateCartItemQuantity(${index}, ${item.quantity - 1})">-</button>
                                    <input type="number" class="form-control text-center mx-2" value="${item.quantity}" min="1" style="width: 60px;" onchange="updateCartItemQuantity(${index}, parseInt(this.value))">
                                    <button class="btn btn-outline-secondary quantity-btn" onclick="updateCartItemQuantity(${index}, ${item.quantity + 1})">+</button>
                                </div>
                            </div>
                            <div>
                                <span class="d-block fw-bold">$${(item.product.price * item.quantity).toFixed(2)}</span>
                                <button class="btn btn-link text-danger p-0 mt-2" onclick="removeCartItem(${index})">Remove</button>
                            </div>
                        </div>
                    </div>
                `;

        cartItemsContainer.appendChild(cartItem);
    });

    updateCartTotals();
}

// Update cart item quantity
function updateCartItemQuantity(index, newQuantity) {
    if (newQuantity < 1) newQuantity = 1;

    cart[index].quantity = newQuantity;
    updateCartUI();
}

// Remove cart item
function removeCartItem(index) {
    if (index >= 0 && index < cart.length) {
        cart.splice(index, 1);
        updateCartUI();
    }
}

// Update cart totals
function updateCartTotals() {
    const subtotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
    const shipping = subtotal > 0 ? (subtotal > 50 ? 0 : 5.99) : 0;
    const tax = subtotal * 0.08;

    document.getElementById('cartSubtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('cartShipping').textContent = shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`;
    document.getElementById('cartTax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('cartTotal').textContent = `$${(subtotal + shipping + tax).toFixed(2)}`;
}

// Update checkout UI
function updateCheckoutUI() {
    const checkoutItemsContainer = document.getElementById('checkoutItems');
    checkoutItemsContainer.innerHTML = '';

    if (cart.length === 0) return;

    cart.forEach(item => {
        const checkoutItem = document.createElement('div');
        checkoutItem.className = 'd-flex justify-content-between mb-2';

        checkoutItem.innerHTML = `
                    <div>${item.product.title.substring(0, 30)}... x${item.quantity}</div>
                    <div>$${(item.product.price * item.quantity).toFixed(2)}</div>
                `;

        checkoutItemsContainer.appendChild(checkoutItem);
    });

    const subtotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
    const shipping = subtotal > 0 ? (subtotal > 50 ? 0 : 5.99) : 0;
    const tax = subtotal * 0.08;

    document.getElementById('checkoutSubtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('checkoutShipping').textContent = shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`;
    document.getElementById('checkoutTax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('checkoutTotal').textContent = `$${(subtotal + shipping + tax).toFixed(2)}`;
}

// Place order
function placeOrder() {
    // Validate form
    const form = document.getElementById('billingForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    // In a real application, you would process the order here
    alert('Order placed successfully! Thank you for your purchase.');

    // Clear cart and redirect to home
    cart = [];
    updateCartUI();
    showPage('landing');
}