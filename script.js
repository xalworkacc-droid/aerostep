// Product Data (Placeholder)
const products = [
  { id: 1, name: 'The Weekend Boot', price: 185.00, vendor: 'AeroStep', image: 'assets/shoe1.png', category: 'Boots' },
  { id: 2, name: 'Anyday Rainboot', price: 145.00, vendor: 'AeroStep', image: 'assets/shoe2.png', category: 'Boots' },
  { id: 3, name: 'Modern Winter Boot', price: 210.00, vendor: 'AeroStep', image: 'assets/shoe3.png', category: 'Boots' },
  { id: 4, name: 'Everyday Sneaker', price: 125.00, vendor: 'AeroStep', image: 'assets/shoe1.png', category: 'Sneakers' },
  { id: 5, name: 'Trail Runner Pro', price: 160.00, vendor: 'AeroStep', image: 'assets/shoe2.png', category: 'Sneakers' },
  { id: 6, name: 'Cityscape Chelsea', price: 190.00, vendor: 'AeroStep', image: 'assets/shoe3.png', category: 'Boots' },
  { id: 7, name: 'All-Weather High-top', price: 135.00, vendor: 'AeroStep', image: 'assets/shoe1.png', category: 'Sneakers' },
  { id: 8, name: 'Classic Loafer', price: 110.00, vendor: 'AeroStep', image: 'assets/shoe2.png', category: 'Slip-ons' },
  { id: 9, name: 'Alpine Trekker', price: 220.00, vendor: 'AeroStep', image: 'assets/shoe3.png', category: 'Boots' },
  { id: 10, name: 'Urban Slip-on', price: 95.00, vendor: 'AeroStep', image: 'assets/shoe1.png', category: 'Slip-ons' },
  { id: 11, name: 'Canvas Low-top', price: 85.00, vendor: 'AeroStep', image: 'assets/shoe2.png', category: 'Sneakers' },
  { id: 12, name: 'Desert Chukka', price: 170.00, vendor: 'AeroStep', image: 'assets/shoe3.png', category: 'Boots' },
  { id: 13, name: 'Eco-Knit Trainer', price: 140.00, vendor: 'AeroStep', image: 'assets/shoe1.png', category: 'Sneakers' },
  { id: 14, name: 'Puffer Snow Boot', price: 200.00, vendor: 'AeroStep', image: 'assets/shoe2.png', category: 'Boots' }
];

// Cart State
let cart = JSON.parse(localStorage.getItem('casualShoeCart')) || [];

// DOM Elements
const cartOverlay = document.getElementById('cartOverlay');
const cartDrawer = document.getElementById('cartDrawer');
const cartOpenBtn = document.getElementById('cartOpenBtn');
const cartCloseBtn = document.getElementById('cartCloseBtn');
const cartItemsContainer = document.getElementById('cartItems');
const cartCountElements = document.querySelectorAll('.cart-count');
const cartTotalElement = document.getElementById('cartTotal');
const mainHeader = document.getElementById('mainHeader');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
  setupEventListeners();
  setupHeroSlider();
  renderProducts();
  renderCheckoutSummary();
});

function setupHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  if (slides.length > 1) {
    let currentSlide = 0;
    setInterval(() => {
      slides[currentSlide].classList.remove('active');
      currentSlide = (currentSlide + 1) % slides.length;
      slides[currentSlide].classList.add('active');
    }, 5000);
  }
}

function setupEventListeners() {
  if (cartOpenBtn) cartOpenBtn.addEventListener('click', openCart);
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
  
  // Sticky Header Logic
  if (mainHeader) {
      window.addEventListener('scroll', () => {
          if (window.scrollY > 50) {
              mainHeader.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.1)';
          } else {
              mainHeader.style.boxShadow = 'none';
          }
      });
  }

  // Size Selection Logic
  const sizeBtns = document.querySelectorAll('.pdp-info .size-btn');
  sizeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
          sizeBtns.forEach(b => b.classList.remove('selected'));
          e.target.classList.add('selected');
      });
  });

  // Category Filtering Logic
  const categoryFilters = document.querySelectorAll('#categoryFilters input[type="checkbox"]');
  if (categoryFilters.length > 0) {
      categoryFilters.forEach(filter => {
          filter.addEventListener('change', (e) => {
              // If 'All' is checked, uncheck others. If others are checked, uncheck 'All'.
              if (e.target.value === 'All' && e.target.checked) {
                  categoryFilters.forEach(f => { if (f.value !== 'All') f.checked = false; });
              } else if (e.target.checked) {
                  document.querySelector('#categoryFilters input[value="All"]').checked = false;
              }
              
              // If nothing is checked, check 'All'
              const anyChecked = Array.from(categoryFilters).some(f => f.checked);
              if (!anyChecked) {
                  document.querySelector('#categoryFilters input[value="All"]').checked = true;
              }
              
              renderProducts();
          });
      });
  }
}

// Cart Functions
function openCart() {
  if (cartOverlay && cartDrawer) {
    cartOverlay.classList.add('open');
    cartDrawer.classList.add('open');
  }
}

function closeCart() {
  if (cartOverlay && cartDrawer) {
    cartOverlay.classList.remove('open');
    cartDrawer.classList.remove('open');
  }
}

function addToCart(productId, quantity = 1, size = '38') {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existingItemIndex = cart.findIndex(item => item.id === productId && item.size === size);
  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += quantity;
  } else {
    cart.push({ ...product, quantity, size });
  }

  saveCart();
  updateCartUI();
  openCart();
}

function addToCartFromPDP(productId) {
  const selectedSizeBtn = document.querySelector('.pdp-info .size-btn.selected');
  const size = selectedSizeBtn ? selectedSizeBtn.textContent.trim() : '38';
  addToCart(productId, 1, size);
}

function removeFromCart(productId, size) {
  cart = cart.filter(item => !(item.id === productId && item.size === size));
  saveCart();
  updateCartUI();
  if (window.location.pathname.includes('checkout')) {
    renderCheckoutSummary();
  }
}

function updateQuantity(productId, size, change) {
  const item = cart.find(i => i.id === productId && i.size === size);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(productId, size);
    } else {
      saveCart();
      updateCartUI();
      if (window.location.pathname.includes('checkout')) {
        renderCheckoutSummary();
      }
    }
  }
}

function saveCart() {
  localStorage.setItem('casualShoeCart', JSON.stringify(cart));
}

function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  cartCountElements.forEach(el => el.textContent = totalItems);
  
  if (cartTotalElement) {
    cartTotalElement.textContent = `$${totalPrice.toFixed(2)}`;
  }

  if (cartItemsContainer) {
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p style="text-align:center; color:var(--text-muted); margin-top:2rem;">Your cart is currently empty.</p>';
    } else {
      cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          <div class="cart-item-details">
            <h4 class="cart-item-title">${item.name}</h4>
            <p class="cart-item-variant">Size: ${item.size}</p>
            <p class="cart-item-price">$${item.price.toFixed(2)}</p>
            <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 0.5rem;">
                <div class="qty-selector">
                  <button class="qty-btn" onclick="updateQuantity(${item.id}, '${item.size}', -1)">-</button>
                  <input type="text" class="qty-input" value="${item.quantity}" readonly>
                  <button class="qty-btn" onclick="updateQuantity(${item.id}, '${item.size}', 1)">+</button>
                </div>
                <button onclick="removeFromCart(${item.id}, '${item.size}')" style="color:var(--text-muted); font-size:0.75rem; text-decoration:underline;">Remove</button>
            </div>
          </div>
        </div>
      `).join('');
    }
  }
}

// Render Products (Homepage / Products Page)
function renderProducts() {
  const productGrid = document.getElementById('productGrid');
  if (!productGrid) return;

  const isHome = window.location.pathname.endsWith('index.html') || window.location.pathname === '/';
  let displayProducts = isHome ? products.slice(0, 4) : products;

  // Apply filters if on products page
  if (!isHome) {
      const categoryFilters = document.querySelectorAll('#categoryFilters input[type="checkbox"]:checked');
      if (categoryFilters.length > 0) {
          const selectedCategories = Array.from(categoryFilters).map(f => f.value);
          if (!selectedCategories.includes('All')) {
              displayProducts = products.filter(p => selectedCategories.includes(p.category));
          }
      }
  }

  productGrid.innerHTML = displayProducts.map(p => `
    <div class="product-card group">
      <a href="product.html?id=${p.id}" class="product-img-wrapper" style="display:block;">
        <span class="product-badge">${p.category}</span>
        <img src="${p.image}" alt="${p.name}" class="product-img main-img">
      </a>
      <div class="product-info">
        <div class="product-vendor">${p.vendor}</div>
        <a href="product.html?id=${p.id}"><h3 class="product-title">${p.name}</h3></a>
        <div class="product-price">$${p.price.toFixed(2)}</div>
        <button class="btn btn-primary" style="width:100%; margin-top:1rem; padding:0.5rem;" onclick="addToCart(${p.id})">Quick Add</button>
      </div>
    </div>
  `).join('');
}

// Render Checkout Summary
function renderCheckoutSummary() {
  const summaryContainer = document.getElementById('checkoutItems');
  const subtotalContainer = document.getElementById('checkoutSubtotal');
  const totalContainer = document.getElementById('checkoutTotal');
  
  if (!summaryContainer || !subtotalContainer || !totalContainer) return;

  if (cart.length === 0) {
    window.location.href = 'index.html'; // Redirect if empty
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = 0.00; // Free shipping
  const total = subtotal + shipping;

  summaryContainer.innerHTML = cart.map(item => `
    <div style="display:flex; justify-content:space-between; margin-bottom:1rem; align-items:center;">
        <div style="display:flex; gap:1rem; align-items:center;">
            <div style="position:relative;">
                <img src="${item.image}" style="width:60px; height:60px; border-radius:8px; background:var(--neutral-light); border:1px solid var(--neutral-gray);">
                <span style="position:absolute; top:-8px; right:-8px; background:var(--primary); color:white; border-radius:50%; width:20px; height:20px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:bold;">${item.quantity}</span>
            </div>
            <div>
                <div style="font-weight:700;">${item.name}</div>
                <div style="font-size:0.875rem; color:var(--text-muted);">Size: ${item.size}</div>
            </div>
        </div>
        <div style="font-weight:700;">$${(item.price * item.quantity).toFixed(2)}</div>
    </div>
  `).join('');
  
  subtotalContainer.textContent = `$${subtotal.toFixed(2)}`;
  totalContainer.textContent = `$${total.toFixed(2)}`;
}
