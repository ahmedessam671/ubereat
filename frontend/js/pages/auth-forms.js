/**
 * Authentication Forms Logic (Login & Register)
 */

document.addEventListener('DOMContentLoaded', () => {
    // If logged in already, don't show login/register pages
    auth.redirectIfAuthenticated();

    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const errorMsg = document.getElementById('error-message');
    const submitBtn = document.getElementById('submit-btn');

    function showError(message) {
        errorMsg.textContent = message;
        errorMsg.classList.remove('hidden');
    }

    function hideError() {
        errorMsg.classList.add('hidden');
        errorMsg.textContent = '';
    }

    function setLoading(isLoading) {
        if (isLoading) {
            submitBtn.setAttribute('disabled', 'true');
        } else {
            submitBtn.removeAttribute('disabled');
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            hideError();
            setLoading(true);

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const response = await api.post('/auth/login', { email, password });
                
                // Assuming response returns { token: "...", user: {...} }
                auth.setSession(response.token, response.user);
                
                // Redirect to homepage
                window.location.href = '/frontend/index.html';
            } catch (error) {
                showError(error.message || 'Login failed. Please check your credentials.');
            } finally {
                setLoading(false);
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            hideError();

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password').value;

            if (password !== confirmPassword) {
                showError('Passwords do not match.');
                return;
            }

            setLoading(true);

            try {
                const response = await api.post('/auth/register', { name, email, password });
                
                // If register automatically logs in, we get a token. If not, redirect to login.
                if (response.token) {
                    auth.setSession(response.token, response.user);
                    window.location.href = '/frontend/index.html';
                } else {
                    window.location.href = '/frontend/login.html';
                }
            } catch (error) {
                showError(error.message || 'Registration failed. Please try again.');
            } finally {
                setLoading(false);
            }
        });
    }
});
