
const products = [
    { id: 1, name: "Premium Wireless Headphones", price: 149.99, originalPrice: 199.99, category: "electronics", rating: 4.8, image: "🎧", featured: true, discount: 25, isNew: false, inStock: true, freeShipping: true, popularity: 95 },
    { id: 2, name: "Organic Cotton T-Shirt", price: 29.99, originalPrice: 39.99, category: "clothing", rating: 4.5, image: "👕", featured: false, discount: 25, isNew: true, inStock: true, freeShipping: false, popularity: 78 },
    { id: 3, name: "Advanced JavaScript Guide", price: 49.99, originalPrice: 49.99, category: "books", rating: 4.9, image: "📚", featured: true, discount: 0, isNew: false, inStock: true, freeShipping: true, popularity: 88 },
    { id: 4, name: "Smart Garden Kit", price: 89.99, originalPrice: 119.99, category: "home", rating: 4.6, image: "🌱", featured: false, discount: 25, isNew: true, inStock: true, freeShipping: true, popularity: 82 },
    { id: 5, name: "Latest Smartphone Pro", price: 799.99, originalPrice: 899.99, category: "electronics", rating: 4.7, image: "📱", featured: true, discount: 11, isNew: true, inStock: true, freeShipping: true, popularity: 92 },
];

let cart = [];
let wishlist = [];
let filteredProducts = [...products];
let currentView = 'grid';
let searchHistory = [];
let activeFilters = {
    categories: [],
    minPrice: 0,
    maxPrice: 1000,
    minRating: 0,
    quickFilters: [],
    inStockOnly: false,
    freeShipping: false,
    hasDiscount: false
};

// Initialize app
function init() {
    renderProducts();
    renderFeaturedSlider();
    setupEventListeners();
    updateProductCount();
    loadSearchHistory();
}

// Enhanced search with suggestions
function setupSearchSuggestions() {
    const searchInput = document.getElementById('searchInput');
    const suggestionsDiv = document.getElementById('searchSuggestions');
    
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        
        if (query.length < 2) {
            suggestionsDiv.classList.add('hidden');
            document.getElementById('clearSearch').classList.add('hidden');
            return;
        }
        
        document.getElementById('clearSearch').classList.remove('hidden');
        
        // Generate suggestions
        const suggestions = generateSuggestions(query);
        
        if (suggestions.length > 0) {
            suggestionsDiv.innerHTML = suggestions.map(suggestion => `
                <div class="search-suggestion p-3 cursor-pointer border-b border-gray-100 last:border-b-0" data-suggestion="${suggestion.text}">
                    <div class="flex items-center gap-3">
                        <span class="text-lg">${suggestion.icon}</span>
                        <div>
                            <div class="font-medium text-gray-800">${suggestion.text}</div>
                            <div class="text-sm text-gray-500">${suggestion.type}</div>
                        </div>
                    </div>
                </div>
            `).join('');
            suggestionsDiv.classList.remove('hidden');
        } else {
            suggestionsDiv.classList.add('hidden');
        }
        
        // Apply search filter
        filterAndSort();
    });
    
    // Handle suggestion clicks
    suggestionsDiv.addEventListener('click', (e) => {
        const suggestion = e.target.closest('.search-suggestion');
        if (suggestion) {
            const text = suggestion.dataset.suggestion;
            searchInput.value = text;
            suggestionsDiv.classList.add('hidden');
            addToSearchHistory(text);
            filterAndSort();
        }
    });
    
    // Clear search
    document.getElementById('clearSearch').addEventListener('click', () => {
        searchInput.value = '';
        suggestionsDiv.classList.add('hidden');
        document.getElementById('clearSearch').classList.add('hidden');
        filterAndSort();
    });
    
    // Hide suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !suggestionsDiv.contains(e.target)) {
            suggestionsDiv.classList.add('hidden');
        }
    });
}

// Generate search suggestions
function generateSuggestions(query) {
    const suggestions = [];
    
    // Product name suggestions
    products.forEach(product => {
        if (product.name.toLowerCase().includes(query)) {
            suggestions.push({
                text: product.name,
                type: 'Product',
                icon: product.image
            });
        }
    });
    
    // Category suggestions
    const categories = ['electronics', 'clothing', 'books', 'home'];
    categories.forEach(category => {
        if (category.includes(query)) {
            const icons = { electronics: '📱', clothing: '👕', books: '📚', home: '🏠' };
            suggestions.push({
                text: category.charAt(0).toUpperCase() + category.slice(1),
                type: 'Category',
                icon: icons[category]
            });
        }
    });
    
    // Price range suggestions
    if (query.includes('under') || query.includes('$')) {
        suggestions.push({
            text: 'Under $50',
            type: 'Price Range',
            icon: '💰'
        });
        suggestions.push({
            text: 'Under $100',
            type: 'Price Range',
            icon: '💰'
        });
    }
    
    // Search history
    searchHistory.forEach(term => {
        if (term.toLowerCase().includes(query) && !suggestions.find(s => s.text === term)) {
            suggestions.push({
                text: term,
                type: 'Recent Search',
                icon: '🕒'
            });
        }
    });
    
    return suggestions.slice(0, 8); // Limit to 8 suggestions
}

// Search history management
function addToSearchHistory(term) {
    if (!searchHistory.includes(term)) {
        searchHistory.unshift(term);
        searchHistory = searchHistory.slice(0, 10); // Keep only 10 recent searches
        localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
    }
}

function loadSearchHistory() {
    const saved = localStorage.getItem('searchHistory');
    if (saved) {
        searchHistory = JSON.parse(saved);
    }
}

// Enhanced product rendering
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    const noResults = document.getElementById('noResults');
    const isListView = currentView === 'list';
    
    if (filteredProducts.length === 0) {
        grid.innerHTML = '';
        noResults.classList.remove('hidden');
        return;
    }
    
    noResults.classList.add('hidden');
    grid.className = isListView ? 'space-y-4' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6';
    
    grid.innerHTML = filteredProducts.map(product => {
        const discountBadge = product.discount > 0 ? `<div class="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">-${product.discount}%</div>` : '';
        const newBadge = product.isNew ? `<div class="absolute top-3 ${product.discount > 0 ? 'left-16' : 'left-3'} bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">NEW</div>` : '';
        const stockBadge = !product.inStock ? `<div class="absolute top-3 right-3 bg-gray-500 text-white px-2 py-1 rounded-full text-xs font-bold">Out of Stock</div>` : '';
        const shippingBadge = product.freeShipping ? `<div class="absolute bottom-3 left-3 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-bold">Free Shipping</div>` : '';
        const originalPrice = product.discount > 0 ? `<span class="text-sm text-gray-500 line-through">$${product.originalPrice}</span>` : '';
        
        if (isListView) {
            return `
                <div class="product-card fade-in bg-white/90 backdrop-blur-sm rounded-xl p-4 border border-gray-200 flex items-center gap-3 relative ${!product.inStock ? 'opacity-75' : ''}">
                    ${discountBadge}${newBadge}${stockBadge}
                    <div class="text-4xl">${product.image}</div>
                    <div class="flex-1">
                        <h3 class="font-bold text-gray-800 mb-1">${product.name}</h3>
                        <div class="flex items-center mb-2">
                            ${renderStars(product.rating)}
                            <span class="text-sm text-gray-600 ml-2">(${product.rating})</span>
                            <span class="text-xs text-gray-500 ml-2">Popularity: ${product.popularity}%</span>
                        </div>
                        <div class="flex items-center gap-2 mb-2">
                            <span class="text-xl font-bold text-green-600">₱${product.price.toLocaleString('en-US')}</span>
                            ${originalPrice}
                        </div>
                        <div class="flex items-center gap-2 text-xs text-gray-500">
                            ${product.inStock ? '<span class="text-green-600">✅ In Stock</span>' : '<span class="text-red-600">❌ Out of Stock</span>'}
                            ${product.freeShipping ? '<span class="text-green-400">🚚 Free Shipping</span>' : ''}
                        </div>
                    </div>
                    <div class="flex flex-col gap-2">
                        <button onclick="toggleWishlist(${product.id})" class="wishlist-heart p-2 rounded-full hover:bg-gray-100 ${wishlist.includes(product.id) ? 'active' : ''}">
                            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clip-rule="evenodd"></path>
                            </svg>
                        </button>
                        <button onclick="addToCart(${product.id})" class="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 py-2 rounded-xl font-semibold transition-all shadow-lg ${!product.inStock ? 'opacity-50 cursor-not-allowed' : ''}" ${!product.inStock ? 'disabled' : ''}>
                            ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="product-card fade-in bg-white/90 backdrop-blur-sm rounded-xl p-5 border border-gray-200 relative group ${!product.inStock ? 'opacity-75' : ''}">
                    ${discountBadge}${newBadge}${stockBadge}
                    <button onclick="toggleWishlist(${product.id})" class="wishlist-heart absolute top-6 right-6 p-2 rounded-full bg-white/80 hover:bg-white ${wishlist.includes(product.id) ? 'active' : ''}">
                        <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clip-rule="evenodd"></path>
                        </svg>
                    </button>
                    <div class="text-6xl text-center mb-4 group-hover:scale-110 transition-transform">${product.image}</div>
                    <h3 class="font-bold text-gray-800 mb-2 text-center">${product.name}</h3>
                    <div class="flex items-center justify-center mb-3">
                        ${renderStars(product.rating)}
                        <span class="text-sm text-gray-600 ml-2">(${product.rating})</span>
                    </div>
                    <div class="text-center mb-3">
                        <div class="flex items-center justify-center gap-2">
                            <span class="text-xl font-bold text-green-600">₱${product.price.toLocaleString('en-US')}</span>
                            ${originalPrice}
                        </div>
                        <div class="text-xs text-gray-500 mt-1">
                            ${product.inStock ? '✅ In Stock' : '❌ Out of Stock'}
                            ${product.freeShipping ? ' • 🚚 Free Shipping' : ''}
                        </div>
                    </div>
                    <button onclick="addToCart(${product.id})" class="mb-2 w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-green-400 hover:to-purple-700 text-white py-3 rounded-xl font-semibold transition-all shadow-lg transform hover:scale-105 ${!product.inStock ? 'opacity-50 cursor-not-allowed' : ''}" ${!product.inStock ? 'disabled' : ''}>
                        ${product.inStock ? 'Add to Cart 🛒' : 'Out of Stock'}
                    </button>
                    <div class="mb-4">
                        ${shippingBadge}
                    </div>
                </div>
            `;
        }
    }).join('');
}

// Enhanced featured slider
function renderFeaturedSlider() {
    const slider = document.getElementById('featuredSlider');
    const featured = products.filter(p => p.featured);
    
    slider.innerHTML = featured.map(product => `
        <div class="flex-shrink-0 w-80 bg-gradient-to-br from-white to-blue-50 rounded-xl p-5 border border-blue-200 relative shadow-lg">
            ${product.discount > 0 ? `<div class="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">-${product.discount}%</div>` : ''}
            ${product.isNew ? `<div class="absolute top-3 ${product.discount > 0 ? 'left-16' : 'left-3'} bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">NEW</div>` : ''}
            <div class="text-5xl text-center mb-3">${product.image}</div>
            <h3 class="font-bold text-gray-800 mb-2 text-center">${product.name}</h3>
            <div class="flex items-center justify-center mb-3">
                ${renderStars(product.rating, 'small')}
                <span class="text-xs text-gray-600 ml-1">(${product.rating})</span>
            </div>
            <div class="text-center mb-4">
                <div class="flex items-center justify-center gap-2">
                    <span class="text-lg font-bold text-green-600">₱${product.price.toLocaleString('en-US')}</span>
                    ${product.discount > 0 ? `<span class="text-sm text-gray-500 line-through">$${product.originalPrice}</span>` : ''}
                </div>
                <div class="text-xs text-gray-500 mt-1">
                    ${product.freeShipping ? '🚚 Free Shipping' : ''}
                </div>
            </div>
            <div class="flex gap-2">
                <button onclick="toggleWishlist(${product.id})" class="wishlist-heart p-2 rounded-xl bg-white hover:bg-gray-50 ${wishlist.includes(product.id) ? 'active' : ''}">
                    <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clip-rule="evenodd"></path>
                    </svg>
                </button>
                <button onclick="addToCart(${product.id})" class="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-green-400 hover:to-purple-700 text-white py-2 rounded-xl font-semibold transition-all text-sm ${!product.inStock ? 'opacity-50 cursor-not-allowed' : ''}" ${!product.inStock ? 'disabled' : ''}>
                    ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
                </button>
            </div>
        </div>
    `).join('');
}

// Enhanced star rendering
function renderStars(rating, size = 'normal') {
    const starSize = size === 'small' ? 'text-xs' : 'text-sm';
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        const filled = i <= Math.floor(rating);
        const halfFilled = i === Math.ceil(rating) && rating % 1 !== 0;
        stars += `<span class="star ${filled ? 'filled' : ''} ${starSize}">${filled ? '★' : halfFilled ? '☆' : '☆'}</span>`;
    }
    return `<div class="flex">${stars}</div>`;
}

// Enhanced cart functionality
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    
    if (!product.inStock) {
        showNotification('This product is currently out of stock', 'error');
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCartUI();
    showNotification(`${product.name} added to cart! 🎉`);
}

// Wishlist functionality
function toggleWishlist(productId) {
    const product = products.find(p => p.id === productId);
    const index = wishlist.indexOf(productId);
    
    if (index > -1) {
        wishlist.splice(index, 1);
        showNotification(`${product.name} removed from wishlist`);
    } else {
        wishlist.push(productId);
        showNotification(`${product.name} added to wishlist! ❤️`);
    }
    
    updateWishlistUI();
    renderProducts();
}

// Update wishlist UI
function updateWishlistUI() {
    document.getElementById('wishlistCount').textContent = wishlist.length;
}

// Enhanced cart UI
function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    cartCount.classList.add('cart-animation');
    setTimeout(() => cartCount.classList.remove('cart-animation'), 600);
    
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="text-center py-8"><div class="text-6xl mb-4">🛒</div><p class="text-gray-500">Your cart is empty</p><p class="text-sm text-gray-400">Add some products to get started!</p></div>';
        cartTotal.textContent = 'Php 0.00';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="flex items-center gap-4 py-3 border-b border-gray-100 last:border-b-0">
            <div class="text-3xl">${item.image}</div>
            <div class="flex-1">
                <h4 class="font-semibold text-gray-800">${item.name}</h4>
                <p class="text-sm text-gray-600">$${item.price} each</p>
                ${item.freeShipping ? '<p class="text-xs text-green-400">🚚 Free Shipping</p>' : ''}
            </div>
            <div class="flex items-center gap-2">
                <button onclick="updateQuantity(${item.id}, -1)" class="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center">-</button>
                <span class="w-8 text-center font-semibold">${item.quantity}</span>
                <button onclick="updateQuantity(${item.id}, 1)" class="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center">+</button>
            </div>
            <div class="text-right">
                <p class="font-bold text-green-600">Php ${(item.price * item.quantity).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                <button onclick="removeFromCart(${item.id})" class="text-red-500 hover:text-red-700 text-xs">Remove</button>
            </div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `Php ${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Update quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCartUI();
        }
    }
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

// Enhanced notification system
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    const bgColor = type === 'error' ? 'bg-red-500' : 'bg-green-500';
    notification.className = `fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.remove('translate-x-full'), 100);
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
}

// Advanced filtering and sorting
function filterAndSort() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const sortBy = document.getElementById('sortSelect').value;
    
    // Apply all filters
    filteredProducts = products.filter(product => {
        // Search filter
        const matchesSearch = !searchTerm || 
            product.name.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm);
        
        // Category filter
        const matchesCategory = activeFilters.categories.length === 0 || 
            activeFilters.categories.includes(product.category);
        
        // Price filter
        const matchesPrice = product.price >= activeFilters.minPrice && 
            product.price <= activeFilters.maxPrice;
        
        // Rating filter
        const matchesRating = product.rating >= activeFilters.minRating;
        
        // Stock filter
        const matchesStock = !activeFilters.inStockOnly || product.inStock;
        
        // Shipping filter
        const matchesShipping = !activeFilters.freeShipping || product.freeShipping;
        
        // Discount filter
        const matchesDiscount = !activeFilters.hasDiscount || product.discount > 0;
        
        // Quick filters
        let matchesQuickFilters = true;
        activeFilters.quickFilters.forEach(filter => {
            switch (filter) {
                case 'on-sale':
                    matchesQuickFilters = matchesQuickFilters && product.discount > 0;
                    break;
                case 'new-arrivals':
                    matchesQuickFilters = matchesQuickFilters && product.isNew;
                    break;
                case 'top-rated':
                    matchesQuickFilters = matchesQuickFilters && product.rating >= 4.5;
                    break;
                case 'under-50':
                    matchesQuickFilters = matchesQuickFilters && product.price < 50;
                    break;
            }
        });
        
        return matchesSearch && matchesCategory && matchesPrice && matchesRating && 
                matchesStock && matchesShipping && matchesDiscount && matchesQuickFilters;
    });
    
    // Enhanced sorting
    filteredProducts.sort((a, b) => {
        switch (sortBy) {
            case 'name-asc': return a.name.localeCompare(b.name);
            case 'name-desc': return b.name.localeCompare(a.name);
            case 'price-low': return a.price - b.price;
            case 'price-high': return b.price - a.price;
            case 'rating-high': return b.rating - a.rating;
            case 'rating-low': return a.rating - b.rating;
            case 'newest': return b.isNew - a.isNew;
            case 'oldest': return a.isNew - b.isNew;
            case 'discount': return b.discount - a.discount;
            case 'popular': return b.popularity - a.popularity;
            case 'relevance':
            default:
                // Relevance sorting based on search term
                if (searchTerm) {
                    const aRelevance = a.name.toLowerCase().indexOf(searchTerm);
                    const bRelevance = b.name.toLowerCase().indexOf(searchTerm);
                    if (aRelevance !== bRelevance) {
                        return aRelevance === -1 ? 1 : bRelevance === -1 ? -1 : aRelevance - bRelevance;
                    }
                }
                return b.popularity - a.popularity;
        }
    });
    
    renderProducts();
    updateProductCount();
}

// Update product count
function updateProductCount() {
    const count = filteredProducts.length;
    const total = products.length;
    document.getElementById('productCount').textContent = `${count} of ${total} products`;
}

// Setup enhanced event listeners
function setupEventListeners() {
    // Search functionality
    setupSearchSuggestions();
    
    // Advanced filters toggle
    document.getElementById('advancedFiltersToggle').addEventListener('click', () => {
        const filtersDiv = document.getElementById('advancedFilters');
        filtersDiv.classList.toggle('open');
    });
    
    // Quick filters
    document.querySelectorAll('.quick-filter').forEach(filter => {
        filter.addEventListener('click', (e) => {
            const filterType = e.target.dataset.filter;
            const index = activeFilters.quickFilters.indexOf(filterType);
            
            if (index > -1) {
                activeFilters.quickFilters.splice(index, 1);
                e.target.classList.remove('active', 'bg-green-400', 'text-white');
                e.target.classList.add('bg-gray-200', 'text-gray-700');
            } else {
                activeFilters.quickFilters.push(filterType);
                e.target.classList.add('active', 'bg-green-400', 'text-white');
                e.target.classList.remove('bg-gray-200', 'text-gray-700');
            }
            
            updateActiveFiltersCount();
            filterAndSort();
        });
    });
    
    // Category filters
    document.querySelectorAll('.category-filter').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const category = e.target.value;
            
            if (category === '') {
                // All categories
                if (e.target.checked) {
                    activeFilters.categories = [];
                    document.querySelectorAll('.category-filter').forEach(cb => {
                        if (cb.value !== '') cb.checked = false;
                    });
                }
            } else {
                if (e.target.checked) {
                    activeFilters.categories.push(category);
                    document.querySelector('.category-filter[value=""]').checked = false;
                } else {
                    const index = activeFilters.categories.indexOf(category);
                    if (index > -1) activeFilters.categories.splice(index, 1);
                    
                    if (activeFilters.categories.length === 0) {
                        document.querySelector('.category-filter[value=""]').checked = true;
                    }
                }
            }
            
            updateActiveFiltersCount();
            filterAndSort();
        });
    });
    
    // Price range filters
    const priceRange = document.getElementById('priceRange');
    const priceRangeValue = document.getElementById('priceRangeValue');
    const minPrice = document.getElementById('minPrice');
    const maxPrice = document.getElementById('maxPrice');
    
    priceRange.addEventListener('input', (e) => {
        activeFilters.maxPrice = parseFloat(e.target.value);
        priceRangeValue.textContent = `$${e.target.value}`;
        maxPrice.value = e.target.value;
        updateActiveFiltersCount();
        filterAndSort();
    });
    
    minPrice.addEventListener('input', (e) => {
        activeFilters.minPrice = parseFloat(e.target.value) || 0;
        updateActiveFiltersCount();
        filterAndSort();
    });
    
    maxPrice.addEventListener('input', (e) => {
        activeFilters.maxPrice = parseFloat(e.target.value) || 1000;
        priceRange.value = e.target.value;
        priceRangeValue.textContent = `$${e.target.value}`;
        updateActiveFiltersCount();
        filterAndSort();
    });
    
    // Rating filters
    document.querySelectorAll('.rating-filter').forEach(radio => {
        radio.addEventListener('change', (e) => {
            activeFilters.minRating = parseFloat(e.target.value);
            updateActiveFiltersCount();
            filterAndSort();
        });
    });
    
    // Feature filters
    document.getElementById('inStockOnly').addEventListener('change', (e) => {
        activeFilters.inStockOnly = e.target.checked;
        updateActiveFiltersCount();
        filterAndSort();
    });
    
    document.getElementById('freeShipping').addEventListener('change', (e) => {
        activeFilters.freeShipping = e.target.checked;
        updateActiveFiltersCount();
        filterAndSort();
    });
    
    document.getElementById('hasDiscount').addEventListener('change', (e) => {
        activeFilters.hasDiscount = e.target.checked;
        updateActiveFiltersCount();
        filterAndSort();
    });
    
    // Sort
    document.getElementById('sortSelect').addEventListener('change', filterAndSort);
    
    // Clear all filters
    document.getElementById('clearAllFilters').addEventListener('click', clearAllFilters);
    document.getElementById('resetFilters').addEventListener('click', clearAllFilters);
    
    // View toggles
    document.getElementById('gridView').addEventListener('click', () => {
        currentView = 'grid';
        document.getElementById('gridView').classList.add('bg-green-400', 'text-white');
        document.getElementById('gridView').classList.remove('bg-gray-200', 'text-gray-600');
        document.getElementById('listView').classList.add('bg-gray-200', 'text-gray-600');
        document.getElementById('listView').classList.remove('bg-green-400', 'text-white');
        renderProducts();
    });
    
    document.getElementById('listView').addEventListener('click', () => {
        currentView = 'list';
        document.getElementById('listView').classList.add('bg-green-400', 'text-white');
        document.getElementById('listView').classList.remove('bg-gray-200', 'text-gray-600');
        document.getElementById('gridView').classList.add('bg-gray-200', 'text-gray-600');
        document.getElementById('gridView').classList.remove('bg-green-400', 'text-white');
        renderProducts();
    });
    
    // Cart modal
    document.getElementById('cartBtn').addEventListener('click', () => {
        document.getElementById('cartModal').classList.remove('hidden');
    });
    
    document.getElementById('closeCart').addEventListener('click', () => {
        document.getElementById('cartModal').classList.add('hidden');
    });
    
    // Slider controls
    document.getElementById('sliderPrev').addEventListener('click', () => {
        document.getElementById('featuredSlider').scrollBy({ left: -320, behavior: 'smooth' });
    });
    
    document.getElementById('sliderNext').addEventListener('click', () => {
        document.getElementById('featuredSlider').scrollBy({ left: 320, behavior: 'smooth' });
    });
    
    // Close modal when clicking outside
    document.getElementById('cartModal').addEventListener('click', (e) => {
        if (e.target.id === 'cartModal') {
            document.getElementById('cartModal').classList.add('hidden');
        }
    });
    
    // Checkout button
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        if (cart.length > 0) {
            showNotification('Redirecting to checkout... 🚀');
        } else {
            showNotification('Your cart is empty!');
        }
    });
}

// Update active filters count
function updateActiveFiltersCount() {
    let count = 0;
    
    if (activeFilters.categories.length > 0) count++;
    if (activeFilters.minPrice > 0 || activeFilters.maxPrice < 1000) count++;
    if (activeFilters.minRating > 0) count++;
    if (activeFilters.quickFilters.length > 0) count += activeFilters.quickFilters.length;
    if (activeFilters.inStockOnly) count++;
    if (activeFilters.freeShipping) count++;
    if (activeFilters.hasDiscount) count++;
    
    const badge = document.getElementById('activeFiltersCount');
    if (count > 0) {
        badge.textContent = count;
        badge.classList.remove('hidden');
        badge.classList.add('advanced-filter-badge');
    } else {
        badge.classList.add('hidden');
        badge.classList.remove('advanced-filter-badge');
    }
}

// Clear all filters
function clearAllFilters() {
    // Reset active filters
    activeFilters = {
        categories: [],
        minPrice: 0,
        maxPrice: 1000,
        minRating: 0,
        quickFilters: [],
        inStockOnly: false,
        freeShipping: false,
        hasDiscount: false
    };
    
    // Reset UI elements
    document.getElementById('searchInput').value = '';
    document.getElementById('clearSearch').classList.add('hidden');
    document.getElementById('priceRange').value = 1000;
    document.getElementById('priceRangeValue').textContent = '$1000';
    document.getElementById('minPrice').value = '';
    document.getElementById('maxPrice').value = '';
    document.getElementById('sortSelect').value = 'relevance';
    
    // Reset checkboxes and radios
    document.querySelectorAll('.category-filter').forEach(cb => {
        cb.checked = cb.value === '';
    });
    
    document.querySelectorAll('.rating-filter').forEach(radio => {
        radio.checked = radio.value === '0';
    });
    
    document.getElementById('inStockOnly').checked = false;
    document.getElementById('freeShipping').checked = false;
    document.getElementById('hasDiscount').checked = false;
    
    // Reset quick filters
    document.querySelectorAll('.quick-filter').forEach(filter => {
        filter.classList.remove('active', 'bg-green-400', 'text-white');
        filter.classList.add('bg-gray-200', 'text-gray-700');
    });
    
    updateActiveFiltersCount();
    filterAndSort();
    showNotification('All filters cleared! 🧹');
}

// Ensure initialization on full page load and client-side navigation
function shoppingInitHandler() {
    // Prevent double initialization
    if (window.__shoppingSectionInitialized) return;
    window.__shoppingSectionInitialized = true;
    init();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', shoppingInitHandler);
} else {
    shoppingInitHandler();
}

// Support for Turbo/PJAX/other client-side navigation frameworks
document.addEventListener('turbo:load', function() {
    window.__shoppingSectionInitialized = false;
    shoppingInitHandler();
});
document.addEventListener('pjax:end', function() {
    window.__shoppingSectionInitialized = false;
    shoppingInitHandler();
});