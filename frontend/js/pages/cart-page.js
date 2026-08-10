/**
 * Cart Page Logic
 * Fetches cart items, handles quantity updates, removal, and total calculations.
 */

document.addEventListener('DOMContentLoaded', () => {
    auth.requireAuth();

    const loader = document.getElementById('cart-loader');
    const errorMsg = document.getElementById('cart-error');
    const emptyState = document.getElementById('cart-empty');
    const content = document.getElementById('cart-content');
    
    const cartList = document.getElementById('cart-list');
    const subtotalEl = document.getElementById('summary-subtotal');
    const totalEl = document.getElementById('summary-total');
    const btnCheckout = document.getElementById('btn-checkout');

    const DELIVERY_FEE = 2.99;
    let localCartItems = [];

    async function loadCartData() {
        try {
            // GET /api/cart
            const data = await api.get('/cart');
            
            // Assume data is array or object with items
            localCartItems = Array.isArray(data) ? data : (data.items || []);
            
            if (localCartItems.length === 0) {
                showEmptyState();
                return;
            }

            renderCart();
            content.classList.remove('hidden');
        } catch (error) {
            showError(error.message || 'Failed to load cart data.');
        } finally {
            loader.classList.add('hidden');
        }
    }

    function renderCart() {
        if (localCartItems.length === 0) {
            content.classList.add('hidden');
            showEmptyState();
            cart.updateBadge(0);
            return;
        }

        let subtotal = 0;

        cartList.innerHTML = localCartItems.map((item, index) => {
            const itemTotal = (item.price * item.quantity);
            subtotal += itemTotal;

            return `
                <li class="cart-item" data-id="${item.id}">
                    <img src="${item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=160'}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <h4 class="cart-item-title">${item.name}</h4>
                        <div class="cart-item-price">$${parseFloat(item.price).toFixed(2)}</div>
                        
                        <div class="cart-item-actions mt-1">
                            <div class="quantity-controls">
                                <button class="qty-btn" onclick="cartPage.updateQty('${item.id}', -1)" ${item.quantity <= 1 ? 'disabled' : ''}>-</button>
                                <div class="qty-value">${item.quantity}</div>
                                <button class="qty-btn" onclick="cartPage.updateQty('${item.id}', 1)">+</button>
                            </div>
                            <button class="btn-remove" onclick="cartPage.removeItem('${item.id}')">Remove</button>
                        </div>
                    </div>
                    <div class="cart-item-total">
                        <strong>$${itemTotal.toFixed(2)}</strong>
                    </div>
                </li>
            `;
        }).join('');

        updateSummary(subtotal);
        cart.updateBadge(localCartItems.length); // Update global counter
    }

    function updateSummary(subtotal) {
        subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        totalEl.textContent = `$${(subtotal + DELIVERY_FEE).toFixed(2)}`;
    }

    function showError(message) {
        errorMsg.textContent = message;
        errorMsg.classList.remove('hidden');
    }

    function showEmptyState() {
        emptyState.classList.remove('hidden');
    }
    
    // Export methods to essentially global scope for inline handlers
    // Normally would use event delegation or bind the events, but this is simpler for pure vanilla HTML demo
    window.cartPage = {
        async updateQty(id, change) {
            const item = localCartItems.find(i => i.id == id);
            if (!item) return;

            const newQty = item.quantity + change;
            if (newQty < 1) return;

            try {
                // If API demands a separate update endpoint: setup here. 
                // E.g. PUT /api/cart/update
                // But we'll just optimistically update for the demo and "fake" a request.
                // await api.put(`/cart/update/${id}`, { quantity: newQty });
                
                item.quantity = newQty;
                renderCart();
            } catch (err) {
                alert('Failed to update quantity');
            }
        },

        async removeItem(id) {
            try {
                // DELETE /api/cart/remove/{id}
                await api.delete(`/cart/remove/${id}`);
                
                // Remove locally
                localCartItems = localCartItems.filter(i => i.id != id);
                renderCart();
            } catch (err) {
                alert('Failed to remove item: ' + err.message);
            }
        }
    };

    // Initialize fetching
    loadCartData();
});
