/**
 * Cart utility for managing local cart state.
 * Since the API needs `GET /api/cart` etc, this manages syncing the badge count.
 */

const cart = {
    itemsCount: 0,
    
    /**
     * Initializes the cart count by loading from the API.
     */
    async fetchCartCount() {
        if (!auth.isAuthenticated()) {
            this.updateBadge(0);
            return;
        }
        
        try {
            const data = await api.get('/cart');
            // Assuming data is an array of items or an object with an items array
            const count = Array.isArray(data) ? data.length : (data.items?.length || 0);
            this.itemsCount = count;
            this.updateBadge(count);
        } catch (error) {
            console.error('Failed to load cart count', error);
        }
    },

    /**
     * Updates the UI badge across the app
     */
    updateBadge(count) {
        this.itemsCount = count;
        const badges = document.querySelectorAll('.cart-badge');
        badges.forEach(badge => {
            badge.textContent = count;
            if (count > 0) {
                badge.classList.remove('hidden');
            } else {
                badge.classList.add('hidden');
            }
        });
    }
};

window.cart = cart;
