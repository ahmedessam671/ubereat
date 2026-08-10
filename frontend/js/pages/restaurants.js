/**
 * Restaurant Details Logic
 * Fetches restaurant info and menu, handles Add to Cart.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Get ID from URL query parameters (e.g. ?id=1)
    const urlParams = new URLSearchParams(window.location.search);
    const restaurantId = urlParams.get('id');

    const loader = document.getElementById('restaurant-loader');
    const errorMsg = document.getElementById('restaurant-error');
    const content = document.getElementById('restaurant-content');
    
    // Header elements
    const headerImg = document.getElementById('header-img');
    const headerName = document.getElementById('header-name');
    const headerDesc = document.getElementById('header-desc');
    
    const menuGrid = document.getElementById('menu-grid');

    if (!restaurantId) {
        showError('Invalid restaurant ID.');
        return;
    }

    async function loadRestaurantData() {
        try {
            // Depending on the backend, we might have two endpoints or one combined endpoint.
            // Requirement said: GET /api/restaurants/{id}/menu
            // Also need restaurant info. Let's assume hitting the menu endpoint returns both, 
            // OR we fetch restaurant details first. We'll do a mock fetch of /restaurants/{id} 
            // and /restaurants/{id}/menu (or just assume menu returns enough info).

            // Fallback for demo purposes: fetch all restaurants to find name, then fetch menu
            const restaurants = await api.get('/restaurants').catch(() => []);
            const currentRes = restaurants.find(r => r.id == restaurantId) || { name: 'Restaurant', category: 'Food Category' };
            
            // Fetch menu
            const menuItems = await api.get(`/restaurants/${restaurantId}/menu`);
            
            renderHeader(currentRes);
            renderMenu(menuItems);
            
            content.classList.remove('hidden');
        } catch (error) {
            showError(error.message || 'Failed to load restaurant details.');
        } finally {
            loader.classList.add('hidden');
        }
    }

    function renderHeader(restaurant) {
        headerName.textContent = restaurant.name;
        headerDesc.textContent = restaurant.category || 'Delicious food delivered to you';
        headerImg.src = restaurant.imageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80';
        
        // Handle image load error
        headerImg.onerror = function() {
            this.src = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80';
        };
    }

    function renderMenu(items) {
        if (!items || items.length === 0) {
            menuGrid.innerHTML = '<p class="text-muted mt-2">No menu items found for this restaurant.</p>';
            return;
        }

        menuGrid.innerHTML = items.map(item => `
            <div class="menu-item">
                <div class="item-info">
                    <h3 class="item-name">${item.name}</h3>
                    <p class="item-desc">${item.description || ''}</p>
                    <div class="item-footer">
                        <span class="item-price">$${parseFloat(item.price).toFixed(2)}</span>
                        <button class="btn btn-primary btn-add" onclick="window.addToCart(${item.id})">
                            Add +
                        </button>
                    </div>
                </div>
                ${item.imageUrl ? `
                    <div class="item-img-wrapper">
                        <img src="${item.imageUrl}" alt="${item.name}" class="item-img" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80'">
                    </div>
                ` : ''}
            </div>
        `).join('');
    }

    function showError(message) {
        errorMsg.textContent = message;
        errorMsg.classList.remove('hidden');
        loader.classList.add('hidden');
    }

    // Expose addToCart globally for the inline onclick handler
    window.addToCart = async function(itemId) {
        if (!auth.isAuthenticated()) {
            window.location.href = '/frontend/login.html';
            return;
        }

        try {
            // POST /api/cart/add
            await api.post('/cart/add', { itemId: itemId, quantity: 1 });
            
            // Reload Cart count
            cart.fetchCartCount();
            
            // Optional: Show toast notification here
            alert('Item added to cart!');
        } catch (error) {
            alert('Failed to add item to cart: ' + error.message);
        }
    };

    loadRestaurantData();
});
