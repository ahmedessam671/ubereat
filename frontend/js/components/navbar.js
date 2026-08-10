/**
 * Navbar Component
 * Dynamically renders the navigation bar based on auth state and injects it into the DOM.
 */

const Navbar = {
    /**
     * Renders the navbar HTML string
     */
    template() {
        const isAuth = auth.isAuthenticated();
        const user = auth.getUser();
        
        return `
            <header class="navbar">
                <div class="container navbar-container">
                    <a href="/frontend/index.html" class="brand">
                        <span class="brand-text">Wasal</span>
                    </a>
                    
                    <nav class="nav-links">
                        ${isAuth ? `
                            <a href="/frontend/orders.html" class="nav-link">My Orders</a>
                            <a href="/frontend/cart.html" class="nav-link cart-link">
                                Cart
                                <span class="cart-badge hidden">0</span>
                            </a>
                            <div class="user-menu">
                                <span class="nav-link">Hi, ${user?.name || 'User'}</span>
                                <button onclick="Navbar.handleLogout()" class="btn btn-secondary btn-sm">Logout</button>
                            </div>
                        ` : `
                            <a href="/frontend/login.html" class="btn btn-secondary btn-sm">Login</a>
                            <a href="/frontend/register.html" class="btn btn-primary btn-sm">Register</a>
                        `}
                    </nav>
                </div>
            </header>
        `;
    },

    /**
     * Logic for logout button
     */
    handleLogout() {
        auth.logout();
        window.location.reload();
    },

    /**
     * Initializes the navbar on the page
     * Requires an element with id="navbar-placeholder"
     */
    init() {
        const placeholder = document.getElementById('navbar-placeholder');
        if (placeholder) {
            placeholder.innerHTML = this.template();
            // Fetch cart count after rendering if logged in
            if (auth.isAuthenticated()) {
                cart.fetchCartCount();
            }
        }
    }
};

// Make it global
window.Navbar = Navbar;

// Auto-init when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    Navbar.init();
});
