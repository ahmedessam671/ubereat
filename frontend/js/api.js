/**
 * API wrapper to handle all fetch requests,
 * centralize the base URL, and automatically attach JWT tokens.
 */

const API_BASE_URL = 'http://localhost:5000/api'; // Update to match your ASP.NET Core port

const api = {
    /**
     * Get JWT token from localStorage
     */
    getToken() {
        return localStorage.getItem('wasal_token');
    },

    /**
     * Generic fetch method
     * @param {string} endpoint - API endpoint (e.g. '/restaurants')
     * @param {object} options - Fetch options (method, body, headers)
     */
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers
        };

        try {
            const response = await fetch(url, config);
            
            // Handle 401 Unauthorized (e.g., token expired)
            if (response.status === 401) {
                auth.logout();
                window.location.href = '/frontend/login.html';
                throw new Error('Session expired. Please log in again.');
            }

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                const errorMsg = data?.message || data?.title || 'An API error occurred';
                throw new Error(errorMsg);
            }

            return data;
        } catch (error) {
            console.error(`API Error on ${endpoint}:`, error);
            throw error;
        }
    },

    get(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'GET' });
    },

    post(endpoint, body, options = {}) {
        return this.request(endpoint, {
            ...options,
            method: 'POST',
            body: JSON.stringify(body)
        });
    },

    put(endpoint, body, options = {}) {
        return this.request(endpoint, {
            ...options,
            method: 'PUT',
            body: JSON.stringify(body)
        });
    },

    delete(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'DELETE' });
    }
};

window.api = api;
