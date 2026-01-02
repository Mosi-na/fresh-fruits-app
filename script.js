const products = [
    { id: 1, name: "Fresh Apples", price: 120, category: "pome", image: "🍎" },
    { id: 2, name: "Organic Bananas", price: 60, category: "tropical", image: "🍌" },
    { id: 3, name: "Juicy Oranges", price: 80, category: "citrus", image: "🍊" },
    { id: 4, name: "Strawberries", price: 250, category: "berries", image: "🍓" },
    { id: 5, name: "Ripe Mangoes", price: 150, category: "tropical", image: "🥭" },
    { id: 6, name: "Pineapples", price: 90, category: "tropical", image: "🍍" },
    { id: 7, name: "Grapes", price: 140, category: "berries", image: "🍇" },
    { id: 8, name: "Watermelon", price: 40, category: "tropical", image: "🍉" },
];

let cart = [];

// DOM Elements
const productGrid = document.getElementById('product-grid');
const cartSidebar = document.getElementById('cart-sidebar');
const overlay = document.getElementById('overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const totalWeightEl = document.getElementById('total-weight');
const totalPriceEl = document.getElementById('total-price');
const checkoutModal = document.getElementById('checkout-modal');
const categoryFilter = document.getElementById('category-filter');
const priceRange = document.getElementById('price-range');
const priceValue = document.getElementById('price-value');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');

// Initial Render
document.addEventListener('DOMContentLoaded', () => {
    renderProducts(products);
    setupEventListeners();
});

function setupEventListeners() {
    searchBtn.addEventListener('click', filterProducts);
    searchInput.addEventListener('input', filterProducts);
    categoryFilter.addEventListener('change', filterProducts);
    priceRange.addEventListener('input', (e) => {
        priceValue.textContent = e.target.value;
        filterProducts();
    });
}

function renderProducts(items) {
    productGrid.innerHTML = items.map(product => `
        <div class="product-card">
            <div class="product-img" style="font-size: 8rem; display: flex; align-items: center; justify-content: center; background: #fdfdfd;">${product.image}</div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="price">₹${product.price} / kg</p>
                <button class="add-btn" onclick="addToCart(${product.id})">Add to Cart</button>
            </div>
        </div>
    `).join('');
}

function filterProducts() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = categoryFilter.value;
    const maxPrice = parseInt(priceRange.value);

    const filtered = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm);
        const matchesCategory = category === 'all' || p.category === category;
        const matchesPrice = p.price <= maxPrice;
        return matchesSearch && matchesCategory && matchesPrice;
    });

    renderProducts(filtered);
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    updateCartUI();
    showToast();
    // Open cart automatically on first add or just notify? Let's just notify to avoid annoyance
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

function changeQty(id, change) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.qty += change;
        if (item.qty <= 0) removeFromCart(id);
        else updateCartUI();
    }
}

function updateCartUI() {
    cartCount.textContent = cart.reduce((acc, item) => acc + item.qty, 0);

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Your cart is empty.</div>';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>₹${item.price} x ${item.qty} kg</p>
                </div>
                <div class="cart-item-controls">
                    <button onclick="changeQty(${item.id}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button onclick="changeQty(${item.id}, 1)">+</button>
                    <button onclick="removeFromCart(${item.id})" style="color: red; margin-left: 5px;">&times;</button>
                </div>
            </div>
        `).join('');
    }

    const totalW = cart.reduce((acc, item) => acc + item.qty, 0);
    const totalP = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

    totalWeightEl.textContent = totalW;
    totalPriceEl.textContent = totalP;
}

// UI Toggles
function toggleCart() {
    cartSidebar.classList.toggle('active');
    overlay.classList.toggle('active');
}

function showCheckout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    toggleCart(); // Close sidebar

    document.getElementById('checkout-count').textContent = totalWeightEl.textContent + ' kg';
    document.getElementById('checkout-total').textContent = totalPriceEl.textContent;
    checkoutModal.style.display = 'flex';
}

function closeCheckout() {
    checkoutModal.style.display = 'none';
}

function processOrder(e) {
    e.preventDefault();
    alert(`Order Placed Successfully! Total: ₹${document.getElementById('checkout-total').textContent}`);
    cart = [];
    updateCartUI();
    closeCheckout();
}

function showToast() {
    const toast = document.getElementById('toast');
    toast.style.display = 'block';
    setTimeout(() => {
        toast.style.display = 'none';
    }, 2000);
}

// Check key
const API_KEY = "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";

// Chatbot Logic
const chatWindow = document.getElementById('chat-window');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const chatToggleBtn = document.getElementById('chat-toggle-btn');

function toggleChat() {
    chatWindow.classList.toggle('active');
    if (chatWindow.classList.contains('active')) {
        chatInput.focus();
    }
}

function handleEnter(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

async function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    // Add User Message
    addMessage(text, 'user-message');
    chatInput.value = '';

    // Show Typing Indicator (visual only for now, or just wait)
    const loadingId = addMessage('Thinking...', 'bot-message');

    // Prepare Context from Products
    const productContext = products.map(p => `- ${p.name}: ₹${p.price}/kg (${p.available ? 'Available' : 'Out of Stock'})`).join('\n');

    const systemPrompt = `You are a helpful assistant for "FreshHarvest", a fruit shop. 
    Here is our current inventory:
    ${productContext}
    
    Answer customer questions about price, availability, and fruit details nicely. 
    Keep answers short and concise. Uses emojis.
    If asked about fruits not in the list, politely say we don't have them yet.`;

    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${API_KEY}`,
                "HTTP-Referer": window.location.href, // Required by OpenRouter
                "X-Title": "FreshHarvest App", // Optional
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "model": "google/gemini-2.0-flash-exp:free", // Using a fast, likely free model on OpenRouter or generic
                // Note: User gave a key but not a model preference. I will use a reliable default like mistral or gemini if available on OR.
                // Or better, let's use "meta-llama/llama-3-8b-instruct:free" or similar if we want to be safe on costs, 
                // but usually "openai/gpt-3.5-turbo" or "google/gemini-2.0-flash-exp:free" is good.
                // Let's try a safe, standard model id for OpenRouter.
                "model": "google/gemini-2.0-flash-exp:free",
                "messages": [
                    { "role": "system", "content": systemPrompt },
                    { "role": "user", "content": text }
                ]
            })
        });

        const data = await response.json();

        // Remove typing indicator
        const loadingMsg = document.getElementById(loadingId);
        if (loadingMsg) loadingMsg.remove();

        if (data.error) {
            addMessage("Oops! My brain is foggy. (API Error)", 'bot-message');
            console.error(data.error);
        } else if (data.choices && data.choices[0]) {
            addMessage(data.choices[0].message.content, 'bot-message');
        } else {
            addMessage("I didn't quite get that.", 'bot-message');
        }

    } catch (error) {
        console.error(error);
        const loadingMsg = document.getElementById(loadingId);
        if (loadingMsg) loadingMsg.remove();
        addMessage("Network error. Please try again.", 'bot-message');
    }
}

function addMessage(text, className) {
    const div = document.createElement('div');
    const id = 'msg-' + Date.now();
    div.id = id;
    div.className = `message ${className}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return id;
}

