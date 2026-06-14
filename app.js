/* ==========================================================================
   COCOPURE WEB APPLICATION SCRIPT
   ========================================================================== */

// --- PRODUCT DATABASE ---
const PRODUCTS = [
    {
        id: 1,
        name: "Extra Virgin Coconut Oil",
        price: 19.99,
        category: "wellness",
        rating: 5,
        badge: "Best Seller",
        image: "images/coconut_oil.png",
        description: "100% organic, cold-pressed virgin coconut oil. Perfect for cooking, skin moisturizing, and deep hair conditioning."
    },
    {
        id: 2,
        name: "Hydrating Coconut Water",
        price: 4.99,
        category: "wellness",
        rating: 5,
        badge: "Pure Electrolytes",
        image: "images/coconut_water.png",
        description: "Pure, electrolyte-rich coconut water harvested from young green coconuts with zero added sugar or preservatives."
    },
    {
        id: 3,
        name: "Organic Coconut Sugar",
        price: 8.99,
        category: "pantry",
        rating: 4,
        badge: "Low GI Sweetener",
        image: "images/coconut_sugar.png",
        description: "A natural, unrefined sweetener made from coconut palm sap. Perfect 1:1 healthy alternative to cane sugar."
    },
    {
        id: 4,
        name: "Handcrafted Coconut Bowls",
        price: 14.99,
        category: "eco",
        rating: 5,
        badge: "Eco-Friendly",
        image: "images/coconut_bowls.png",
        description: "Reclaimed coconut shells handcrafted into beautiful, durable bowls. 100% natural, unique, and food-safe."
    }
];

// --- APP STATE ---
let cart = [];
let currentFilter = 'all';
let currentSlide = 0;
let slideInterval;

// --- DOM ELEMENTS ---
const header = document.getElementById('main-header');
const mobileToggle = document.getElementById('mobile-toggle');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const productGrid = document.getElementById('product-grid');
const filterBtns = document.querySelectorAll('.filter-btn');

// Cart Elements
const cartBtn = document.getElementById('cart-btn');
const cartCount = document.getElementById('cart-count');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartCloseBtn = document.getElementById('cart-close-btn');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartDrawerCount = document.getElementById('cart-drawer-count');
const cartSubtotal = document.getElementById('cart-subtotal');
const cartSummaryContainer = document.getElementById('cart-summary-container');
const emptyCartMsg = document.getElementById('empty-cart-msg');
const cartContinueShoppingBtn = document.getElementById('cart-continue-shopping');

// Modal Elements
const successModal = document.getElementById('success-modal');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalOkBtn = document.getElementById('modal-ok-btn');
const checkoutBtn = document.getElementById('checkout-btn');

// Forms & Carousel
const newsletterForm = document.getElementById('newsletter-form');
const newsletterEmail = document.getElementById('newsletter-email');
const newsletterMessage = document.getElementById('newsletter-message');

const testimonialSlides = document.querySelectorAll('.testimonial-slide');
const sliderPrev = document.getElementById('slider-prev');
const sliderNext = document.getElementById('slider-next');
const sliderDots = document.querySelectorAll('.dot');
const storyVideoPlay = document.getElementById('story-video-play');

// ==========================================================================
// 1. DYNAMIC PRODUCT RENDERING
// ==========================================================================

function renderProducts() {
    productGrid.innerHTML = '';
    
    const filteredProducts = currentFilter === 'all' 
        ? PRODUCTS 
        : PRODUCTS.filter(p => p.category === currentFilter);
        
    filteredProducts.forEach(product => {
        const ratingStars = '⭐'.repeat(product.rating);
        
        const cardHtml = `
            <article class="product-card" data-id="${product.id}">
                <div class="product-image-box">
                    ${product.badge ? `<span class="product-tag-badge">${product.badge}</span>` : ''}
                    <img src="${product.image}" alt="${product.name}" class="product-img" loading="lazy">
                </div>
                <div class="product-info">
                    <div class="product-rating" aria-label="Rating: ${product.rating} stars">${ratingStars}</div>
                    <h3 class="product-card-title">${product.name}</h3>
                    <p class="product-card-desc">${product.description}</p>
                    <div class="product-footer">
                        <span class="product-price">$${product.price.toFixed(2)}</span>
                        <button class="add-to-cart-btn" aria-label="Add ${product.name} to cart" onclick="addToCart(${product.id})">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        </button>
                    </div>
                </div>
            </article>
        `;
        productGrid.innerHTML += cardHtml;
    });
}

// ==========================================================================
// 2. INTERACTIVE SHOPPING CART LOGIC
// ==========================================================================

// Open / Close Drawer
function toggleCart(isOpen) {
    if (isOpen) {
        cartDrawer.classList.add('open');
        cartDrawer.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Lock background scroll
    } else {
        cartDrawer.classList.remove('open');
        cartDrawer.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Unlock background scroll
    }
}

// Add Item
window.addToCart = function(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.product.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ product, quantity: 1 });
    }
    
    updateCartUI();
    toggleCart(true); // Open drawer on addition
};

// Remove Item
function removeFromCart(productId) {
    cart = cart.filter(item => item.product.id !== productId);
    updateCartUI();
}

// Change Quantity
function changeQuantity(productId, delta) {
    const item = cart.find(item => item.product.id === productId);
    if (!item) return;
    
    item.quantity += delta;
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        updateCartUI();
    }
}

// Calculate & Update UI
function updateCartUI() {
    // Total count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    cartDrawerCount.textContent = totalItems;
    
    // Subtotal
    const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    
    // Toggle Empty State vs List State
    if (cart.length === 0) {
        emptyCartMsg.classList.remove('hidden');
        cartSummaryContainer.classList.add('hidden');
        // Clear item list nodes (except the empty cart message)
        const items = cartItemsContainer.querySelectorAll('.cart-item');
        items.forEach(el => el.remove());
    } else {
        emptyCartMsg.classList.add('hidden');
        cartSummaryContainer.classList.remove('hidden');
        
        // Remove existing items and rebuild list
        const items = cartItemsContainer.querySelectorAll('.cart-item');
        items.forEach(el => el.remove());
        
        cart.forEach(item => {
            const itemHtml = document.createElement('div');
            itemHtml.className = 'cart-item';
            itemHtml.innerHTML = `
                <div class="cart-item-img-box">
                    <img src="${item.product.image}" alt="${item.product.name}">
                </div>
                <div class="cart-item-info">
                    <h4 class="cart-item-title">${item.product.name}</h4>
                    <span class="cart-item-price">$${item.product.price.toFixed(2)}</span>
                    <div class="cart-item-qty">
                        <button class="qty-btn" aria-label="Decrease quantity" onclick="changeQuantity(${item.product.id}, -1)">-</button>
                        <span class="qty-val">${item.quantity}</span>
                        <button class="qty-btn" aria-label="Increase quantity" onclick="changeQuantity(${item.product.id}, 1)">+</button>
                    </div>
                </div>
                <button class="cart-item-remove" aria-label="Remove item" onclick="changeQuantity(${item.product.id}, -${item.quantity})">×</button>
            `;
            cartItemsContainer.appendChild(itemHtml);
        });
    }
    
    // Global function links inside template
    window.changeQuantity = changeQuantity;
}

// ==========================================================================
// 3. CAROUSEL / TESTIMONIALS SLIDER
// ==========================================================================

function showSlide(index) {
    testimonialSlides.forEach(slide => {
        slide.classList.remove('active');
    });
    sliderDots.forEach(dot => {
        dot.classList.remove('active');
    });
    
    testimonialSlides[index].classList.add('active');
    sliderDots[index].classList.add('active');
    currentSlide = index;
}

function nextSlide() {
    let next = currentSlide + 1;
    if (next >= testimonialSlides.length) next = 0;
    showSlide(next);
}

function prevSlide() {
    let prev = currentSlide - 1;
    if (prev < 0) prev = testimonialSlides.length - 1;
    showSlide(prev);
}

function startSlideInterval() {
    stopSlideInterval();
    slideInterval = setInterval(nextSlide, 6000); // Auto change slide every 6s
}

function stopSlideInterval() {
    if (slideInterval) clearInterval(slideInterval);
}

// ==========================================================================
// 4. MODALS & FORMS
// ==========================================================================

function toggleModal(isOpen) {
    if (isOpen) {
        successModal.classList.add('open');
        successModal.setAttribute('aria-hidden', 'false');
    } else {
        successModal.classList.remove('open');
        successModal.setAttribute('aria-hidden', 'true');
    }
}

// Newsletter submit feedback
function handleNewsletter(e) {
    e.preventDefault();
    const emailVal = newsletterEmail.value.trim();
    if (emailVal) {
        newsletterMessage.textContent = "Thank you! You've been subscribed to the Coco Club (15% code sent!).";
        newsletterMessage.classList.remove('hidden');
        newsletterForm.reset();
        
        setTimeout(() => {
            newsletterMessage.classList.add('hidden');
        }, 5000);
    }
}

// Sourcing Video Click (Demo action)
function handleVideoClick() {
    // Show a custom mock video player alert or modal
    document.getElementById('modal-title-text').textContent = "Sourcing Video Playing";
    document.getElementById('modal-msg-text').textContent = "This section would normally load a beautiful documentary video showcasing organic harvesting, palm-tree climbing, and the cold-press oil facility on Maui. For now, enjoy exploring CocoPure!";
    toggleModal(true);
}

// ==========================================================================
// 5. EVENT LISTENERS & INITIALIZATION
// ==========================================================================

// Header Scroll Effect
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// Mobile Hamburger Menu Toggle
mobileToggle.addEventListener('click', () => {
    mobileToggle.classList.toggle('open');
    navMenu.classList.toggle('open');
});

// Close Mobile Nav Menu on Link Clicks
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        mobileToggle.classList.remove('open');
        navMenu.classList.remove('open');
        
        // Update active class
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
    });
});

// Product Filtering Listeners
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.getAttribute('data-filter');
        renderProducts();
    });
});

// Cart Open/Close Click Handlers
cartBtn.addEventListener('click', () => toggleCart(true));
cartCloseBtn.addEventListener('click', () => toggleCart(false));
cartOverlay.addEventListener('click', () => toggleCart(false));
cartContinueShoppingBtn.addEventListener('click', () => toggleCart(false));

// Checkout Click Handler
checkoutBtn.addEventListener('click', () => {
    toggleCart(false);
    
    // Display Custom Success modal
    document.getElementById('modal-title-text').textContent = "Checkout Completed!";
    document.getElementById('modal-msg-text').textContent = "Success! Your checkout is complete. We are preparing your fresh shipment of certified organic coconut products. Enjoy free shipping!";
    toggleModal(true);
    
    // Reset cart
    cart = [];
    updateCartUI();
});

// Modal Dialog Close Listeners
modalCloseBtn.addEventListener('click', () => toggleModal(false));
modalOkBtn.addEventListener('click', () => toggleModal(false));
document.querySelector('.modal-overlay').addEventListener('click', () => toggleModal(false));

// Form Submission
newsletterForm.addEventListener('submit', handleNewsletter);

// Carousel Controls
sliderPrev.addEventListener('click', () => {
    prevSlide();
    startSlideInterval(); // Reset interval timer
});

sliderNext.addEventListener('click', () => {
    nextSlide();
    startSlideInterval(); // Reset interval timer
});

sliderDots.forEach(dot => {
    dot.addEventListener('click', () => {
        const index = parseInt(dot.getAttribute('data-index'));
        showSlide(index);
        startSlideInterval();
    });
});

// Video play click
storyVideoPlay.addEventListener('click', handleVideoClick);

// Active navigation highlighting based on scroll
const sections = document.querySelectorAll('section');
window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.pageYOffset >= (sectionTop - varHeaderHeight())) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

function varHeaderHeight() {
    return window.innerWidth <= 768 ? 70 : 80;
}

// --- INITIALIZE WEB APP ---
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
    startSlideInterval();
});
