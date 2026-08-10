/**
 * Authentication utility for managing user state.
 */

const auth = {
    /**
     * Save token to localStorage
     * @param {string} token 
     * @param {object} user - User metadata (optional)
     */
    setSession(token, user = null) {
        localStorage.setItem('wasal_token', token);
        if (user) {
            localStorage.setItem('wasal_user', JSON.stringify(user));
        }
    },

    /**
     * Clear session and log out
     */
    logout() {
        localStorage.removeItem('wasal_token');
        localStorage.removeItem('wasal_user');
    },

    /**
     * Check if user is authenticated
     * @returns {boolean}
     */
    isAuthenticated() {
        return !!localStorage.getItem('wasal_token');
    },

    /**
     * Get stored user details
     * @returns {object|null}
     */
    getUser() {
        const userStr = localStorage.getItem('wasal_user');
        if (!userStr) return null;
        try {
            return JSON.parse(userStr);
        } catch (e) {
            return null;
        }
    },

    /**
     * Require authentication for a page. Redirects if not logged in.
     */
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = '/frontend/login.html';
        }
    },

    /**
     * Redirect authenticated users away from forms they shouldn't see (like login/register)
     */
    redirectIfAuthenticated() {
        if (this.isAuthenticated()) {
            window.location.href = '/frontend/index.html';
        }
    }
};

window.auth = auth;
