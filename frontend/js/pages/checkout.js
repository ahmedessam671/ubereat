/**
 * Checkout Page Logic
 * Fetches cart to display summary, and simulates checkout POST request.
 */

document.addEventListener('DOMContentLoaded', () => {
    auth.requireAuth();

    const loader = document.getElementById('checkout-loader');
    const errorMsg = document.getElementById('checkout-error');
    const content = document.getElementById('checkout-content');
    const successView = document.getElementById('checkout-success');
    
    const itemsList = document.getElementById('checkout-items');
    const subtotalEl = document.getElementById('summary-subtotal');
    const totalEl = document.getElementById('summary-total');
    const checkoutForm = document.getElementById('checkout-form');
    const btnPlaceOrder = document.getElementById('btn-place-order');

    const DELIVERY_FEE = 2.99;
    let localCartItems = [];

    async function loadCheckoutData() {
        try {
            const data = await api.get('/cart');
            localCartItems = Array.isArray(data) ? data : (data.items || []);
            
            if (localCartItems.length === 0) {
                // Should not happen normally if they clicked from Cart, but just in case
                window.location.href = '/frontend/cart.html';
                return;
            }

            renderSummary();
            content.classList.remove('hidden');
        } catch (error) {
            showError(error.message || 'Failed to initialize checkout.');
        } finally {
            loader.classList.add('hidden');
        }
    }

    function renderSummary() {
        let subtotal = 0;

        itemsList.innerHTML = localCartItems.map(item => {
            const itemTotal = (item.price * item.quantity);
            subtotal += itemTotal;
            return `
                <li class="checkout-item">
                    <div class="checkout-item-name">
                        <span class="checkout-item-qty">${item.quantity}x</span> ${item.name}
                    </div>
                    <strong>$${itemTotal.toFixed(2)}</strong>
                </li>
            `;
        }).join('');

        subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        totalEl.textContent = `$${(subtotal + DELIVERY_FEE).toFixed(2)}`;
    }

    function showError(message) {
        errorMsg.textContent = message;
        errorMsg.classList.remove('hidden');
    }

    function setLoading(isLoading) {
        if (isLoading) {
            btnPlaceOrder.setAttribute('disabled', 'true');
        } else {
            btnPlaceOrder.removeAttribute('disabled');
        }
    }

    checkoutForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const address = document.getElementById('address').value;
        const phone = document.getElementById('phone').value;
        const notes = document.getElementById('notes').value;

        setLoading(true);
        errorMsg.classList.add('hidden');

        try {
            // POST /api/orders/checkout
            await api.post('/orders/checkout', {
                address,
                phone,
                notes,
                paymentMethod: 'cash'
            });

            // On success
            content.classList.add('hidden');
            successView.classList.remove('hidden');
            cart.updateBadge(0); // Cart is now empty

        } catch (error) {
            showError(error.message || 'Failed to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    });

    loadCheckoutData();
});
