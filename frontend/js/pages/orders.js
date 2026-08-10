/**
 * Orders History Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    auth.requireAuth();

    const loader = document.getElementById('orders-loader');
    const errorMsg = document.getElementById('orders-error');
    const content = document.getElementById('orders-content');
    const emptyState = document.getElementById('orders-empty');
    const ordersList = document.getElementById('orders-list');

    async function loadOrders() {
        try {
            // GET /api/orders/my-orders
            const orders = await api.get('/orders/my-orders');
            
            if (!orders || orders.length === 0) {
                showEmptyState();
                return;
            }

            renderOrders(orders);
            content.classList.remove('hidden');
        } catch (error) {
            showError(error.message || 'Failed to load your orders.');
        } finally {
            loader.classList.add('hidden');
        }
    }

    function renderOrders(orders) {
        // Sort orders newest first
        const sorted = orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));

        ordersList.innerHTML = sorted.map(order => {
            const date = new Date(order.orderDate).toLocaleDateString(undefined, { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            });

            return `
                <div class="order-card">
                    <div class="order-header">
                        <div class="order-meta">
                            <div class="order-meta-col">
                                <span class="meta-label">ORDER PLACED</span>
                                <span class="meta-value">${date}</span>
                            </div>
                            <div class="order-meta-col">
                                <span class="meta-label">TOTAL</span>
                                <span class="meta-value">$${parseFloat(order.totalAmount).toFixed(2)}</span>
                            </div>
                            <div class="order-meta-col">
                                <span class="meta-label">ORDER #</span>
                                <span class="meta-value">${order.id || 'N/A'}</span>
                            </div>
                        </div>
                        <div class="order-status status-${(order.status || 'pending').toLowerCase()}">
                            ${order.status || 'Pending'}
                        </div>
                    </div>
                    
                    <div class="order-body">
                        <ul class="order-items-list">
                            ${(order.items || []).map(item => `
                                <li class="order-item">
                                    <span>
                                        <span class="order-item-qty">${item.quantity}x</span> 
                                        ${item.name || item.productName || 'Item'}
                                    </span>
                                    <span>$${(item.price * item.quantity).toFixed(2)}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                </div>
            `;
        }).join('');
    }

    function showError(message) {
        errorMsg.textContent = message;
        errorMsg.classList.remove('hidden');
    }

    function showEmptyState() {
        emptyState.classList.remove('hidden');
    }

    loadOrders();
});
