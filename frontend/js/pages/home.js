/**
 * Home Page Logic
 * Fetches and displays restaurants.
 */

document.addEventListener('DOMContentLoaded', () => {
    const restaurantsGrid = document.getElementById('restaurants-grid');
    const loader = document.getElementById('restaurants-loader');
    const errorMsg = document.getElementById('restaurants-error');

    async function loadRestaurants() {
        try {
            // Using the API wrapper built earlier
            const restaurants = await api.get('/restaurants');
            
            if (!restaurants || restaurants.length === 0) {
                showEmptyState();
                return;
            }

            renderRestaurants(restaurants);
        } catch (error) {
            showError(error.message || 'Failed to load restaurants.');
        } finally {
            loader.classList.add('hidden');
        }
    }

    function renderRestaurants(restaurants) {
        restaurantsGrid.innerHTML = restaurants.map(restaurant => `
            <a href="/frontend/restaurants.html?id=${restaurant.id}" class="card restaurant-card">
                <div class="restaurant-img-wrapper">
                    <img src="${restaurant.imageUrl || 'https://images.unsplash.com/photo-1550547660-d9450f859349?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'}" alt="${restaurant.name}" class="restaurant-img" onerror="this.src='https://images.unsplash.com/photo-1550547660-d9450f859349?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'">
                </div>
                <div class="restaurant-info">
                    <h3 class="restaurant-name">${restaurant.name}</h3>
                    <p class="restaurant-category">${restaurant.category || 'Food Delivery'}</p>
                    <div class="restaurant-footer">
                        <span class="rating">
                            ★ ${parseFloat(restaurant.rating || 4.5).toFixed(1)}
                        </span>
                        <span class="delivery-time">${restaurant.deliveryTime || '20-30'} min</span>
                    </div>
                </div>
            </a>
        `).join('');
    }

    function showError(message) {
        errorMsg.textContent = message;
        errorMsg.classList.remove('hidden');
    }

    function showEmptyState() {
        restaurantsGrid.innerHTML = `
            <div class="text-center" style="grid-column: 1 / -1; padding: 3rem 0;">
                <h3 class="text-muted">No restaurants available right now.</h3>
                <p>Please check back later.</p>
            </div>
        `;
    }

    // Initialize fetching
    loadRestaurants();
});
