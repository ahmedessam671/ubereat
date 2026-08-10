/**
 * Admin Dashboard Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // Optionally check if user is admin role here
    auth.requireAuth();

    // Tab Navigation
    const links = document.querySelectorAll('.sidebar-nav .sidebar-link');
    const panels = document.querySelectorAll('.admin-panel');

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-target');
            if (!targetId) return;

            // Update active link
            links.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Update active panel
            panels.forEach(p => p.classList.add('hidden'));
            document.getElementById(targetId).classList.remove('hidden');

            // Mobile menu close
            document.getElementById('admin-sidebar').classList.remove('open');
            
            // Trigger load if needed
            if (targetId === 'panel-orders') {
                admin.loadActiveOrders();
            } else if (targetId === 'panel-restaurants') {
                admin.loadRestaurants();
            }
        });
    });

    // Mobile Toggle
    document.getElementById('sidebar-toggle')?.addEventListener('click', () => {
        document.getElementById('admin-sidebar').classList.toggle('open');
    });

    // API Integration
    const admin = {
        async loadRestaurants() {
            const tbody = document.getElementById('admin-restaurants-list');
            tbody.innerHTML = '<tr><td colspan="5" class="text-center p-3">Loading...</td></tr>';
            
            try {
                const data = await api.get('/restaurants');
                if (!data || data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5" class="text-center p-3 text-muted">No restaurants found.</td></tr>';
                    return;
                }

                tbody.innerHTML = data.map(r => `
                    <tr>
                        <td>#${r.id}</td>
                        <td class="font-weight-bold">${r.name}</td>
                        <td>${r.category || 'N/A'}</td>
                        <td><span class="badge badge-success">Active</span></td>
                        <td>
                            <button class="btn btn-secondary btn-sm" onclick="alert('Edit clicked')">Edit</button>
                            <button class="btn btn-secondary btn-sm" style="color:var(--color-error)" onclick="alert('Delete clicked')">Del</button>
                        </td>
                    </tr>
                `).join('');
            } catch (error) {
                tbody.innerHTML = `<tr><td colspan="5" class="text-center p-3 text-error">${error.message}</td></tr>`;
            }
        },

        async loadActiveOrders() {
            const tbody = document.getElementById('admin-orders-list');
            tbody.innerHTML = '<tr><td colspan="5" class="text-center p-3">Loading...</td></tr>';
            
            try {
                // Normally an admin endpoint like /api/admin/orders
                // For demo, fall back to what we expect to exist or mock
                const data = await api.get('/orders/my-orders').catch(() => []);
                
                if (!data || data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5" class="text-center p-3 text-muted">No active orders found.</td></tr>';
                    return;
                }

                tbody.innerHTML = data.map(o => `
                    <tr>
                        <td>#${o.id || 'N/A'}</td>
                        <td>User_${o.userId || '1'}</td>
                        <td class="font-weight-bold">$${parseFloat(o.totalAmount).toFixed(2)}</td>
                        <td><span class="badge badge-warning">${o.status || 'Pending'}</span></td>
                        <td>
                            <button class="btn btn-secondary btn-sm" onclick="alert('Update status clicked')">Update</button>
                        </td>
                    </tr>
                `).join('');
            } catch (error) {
                tbody.innerHTML = `<tr><td colspan="5" class="text-center p-3 text-error">${error.message}</td></tr>`;
            }
        }
    };

    window.admin = admin;

    // Load initial panel
    admin.loadRestaurants();
});
